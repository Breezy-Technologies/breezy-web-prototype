"use client";
import { Avatar, BuyerWizard, BuyerResult, type BuyerPick } from "@/components/home/BuyerWizard";
import { SearchStart } from "@/components/home/SearchStart";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMapCtx } from "@/components/map/MapProvider";
import { useApp } from "@/components/AppState";
import { SideNav, NAV_W, DevAction } from "@/components/home/SideNav";
import { SearchBar, previewSearchState } from "@/components/home/SearchBar";
import { AddressResult, ResultsPanel, SortMenu } from "@/components/home/LeftPanel";
import { AllFiltersPanel, FilterBar, FilterDropdown, useFilterState } from "@/components/home/Filters";
import { HomeCard } from "@/components/home/HomeCard";
import { Toast, useToast } from "@/components/home/Toast";
import { PricePins } from "@/components/home/PricePins";
import { HoverCard } from "@/components/home/HoverCard";
import { ParcelLift, ParcelHit } from "@/components/home/ParcelLift";
import { DetailPanel } from "@/components/home/DetailPanel";
import { MapControls } from "@/components/home/MapControls";
import { AreaCompsPreview } from "@/components/home/CompsFlow";
import { FlowKind, ReportFlow } from "@/components/report/ReportFlow";
import { frameLot } from "@/lib/map/frame";
import { useComps, compLngLat, isCompsManual, setCompsManual, setSubjectSpecs, subjectSpecs, asReviewed } from "@/components/comps/useComps";
import { AreaDraw, AreaToggle, DrawLayer } from "@/components/comps/CompArea";
import { CompsReview } from "@/components/home/CompsFlow";
import { CompsChoice } from "@/components/comps/CompsChoice";
import { MINI_W, SubjectMini } from "@/components/comps/SubjectMini";
import { CompsSide } from "@/components/comps/CompsSide";
import { CompPins } from "@/components/comps/CompPins";
import { CompRadius, RadiusChip } from "@/components/comps/CompRadius";
import { CompsExport } from "@/components/comps/CompsExport";
import { compsFor } from "@/lib/comps";
import { SavedSheet, searchCriteria, seedFilters, useAlerts, useSearchSheet } from "@/components/home/Saved";
import { SavedSearch, propKey, useSaved } from "@/components/SavedState";
import { ShareModal, useShare } from "@/components/home/Share";
import { AreaReport, Report, ReportsPage, useReports } from "@/components/home/Reports";
import { Listing, OppType, listingForAddress, lotListing } from "@/lib/fake";
import { LOTS } from "@/lib/silverlake";
import { Filters, SortKey, fDef, fDims, homeOk, sortListings } from "@/lib/filters";
import { Area, DEFAULT_PLACE, Place, areaSq, drawnPlace, isCovered, resolveArea, searchPlaces, viewportPlace } from "@/lib/places";
import { BBox, LngLat, hashStr, pointInRings, ringBBox } from "@/lib/geo";
import { versionsOf } from "@/lib/roiVersions";
import type { RoiView } from "@/components/report/roi2/UpsideReportV2";
import { dealKey, saveDeal, setActiveVersion } from "@/components/report/roi2/compsCase";
import { saveV2Scenario } from "@/components/report/roi2/scenarios";
import { accessNow, billing, entryOf, paywall, reportKey, spend, useEntitlements } from "@/lib/billing";
import { NotesPage } from "@/components/home/ai/NotesPage";
import { AssistantPage } from "@/components/home/ai/AssistantPage";
import { BillingHost } from "@/components/billing/Paywall";
import { PromoCard } from "@/components/billing/PromoCard";
import { DESKTOP_CREDITS, REWARDS, REWARDS_KEY, getStarted, taskOf, useGetStarted, type Stage, type Task } from "@/lib/getStarted";
import { ContinueFromPhone, HandoffTip, WelcomeWeb, type Tip, type Welcome } from "@/components/home/Handoff";
import { JOURNEYS, PHONE_MAP, landing as handoffLanding, phoneContinue, phoneSession, type Landing } from "@/lib/handoff/journeys";
import { Checklist, Coach, CoachStep, EarnedToast } from "@/components/home/GetStarted";
import { RadarAlerts } from "@/components/home/RadarAlerts";
import { HomeTour } from "@/components/home/HomeTour";
import { RadarPrompt } from "@/components/home/RadarPrompt";
import { PRICING } from "@/lib/pricing.config";
import { journeyAt, readJourney, takeJourneyParam } from "@/lib/protoJourneys";
import { FirstSearchCelebration, claimFirstSearch } from "@/components/home/FirstSearch";
import { ReelAlert, type ReelMatch } from "@/components/home/ReelAlert";
import { useReel } from "@/components/useReel";
import { isReel, HERO, REEL_BUYER } from "@/lib/reel";
import { TaskBar } from "@/components/home/TaskBar";

const GAP = 12;
// Results column width per layout (1 / 2 / 3 columns of cards); Home and 1 column stay 388.
const COL_W = [388, 388, 664, 940];
// Window width needed for 2 and 3 columns (the map still keeps ~800 px next to them).
const colsFit = (w: number) => (w >= 2100 ? 3 : w >= 1600 ? 2 : 1);
const COLS_KEY = "bz-results-cols";
const NUDGE_KEY = "bz-gs-nudged";
// Dev menu → Reset prototype (25 Nov): back to a first visit. Everything the prototype
// keeps (session and local "bz-" keys: onboarding, picks, nav style, Make Breezy yours,
// saved data, plan state) is cleared and the page reloads on /onboarding, so the defaults
// apply: the Create flyout, onboarding first, then the Make Breezy yours nudge.
function resetPrototype() {
  try {
    sessionStorage.clear();
    Object.keys(localStorage).filter(k => k.startsWith("bz-")).forEach(k => localStorage.removeItem(k));
  } catch {}
  window.location.href = "/onboarding";
}
// Top of the visible map below the filter bar (search-this-area pill and viewport box).
const BAR_BOTTOM = 70;

// Camera zoom when a property's panel opens or a parcel is selected (review feedback: parcel-level view).

const SEG_BTN: React.CSSProperties = { display: "flex", alignItems: "center", gap: 8, height: 40, padding: "0 16px", border: "none", borderRadius: 0, background: "transparent", font: "700 14px/20px var(--font-sans)", color: "rgb(18,18,18)", cursor: "pointer", whiteSpace: "nowrap" };

const TOUR_TAIL = " Pick up right where you left off, or take a quick tour of Breezy on the web.";

export default function HomeWeb() {
  const router = useRouter();
  const { map, ready, setInset, setAreaRings, offline, setHeat } = useMapCtx();
  const { place, rings, listings, picks, user, choosePlace, chooseAreas, areas, onboarded, restartOnboarding } = useApp();
  const [navX, setNavX] = useState(false);
  const [view, setView] = useState<"home" | "results">("home");
  // Dev menu preview of saved searches / properties returning nothing or failing (BREEZY-7759).
  const [savedPreview, setSavedPreview] = useState<"empty" | "error" | null>(null);
  // Multi-column results: the user's choice (persisted), capped by what the window fits.
  const [winW, setWinW] = useState(0);
  useEffect(() => { const f = () => setWinW(window.innerWidth); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const [colsPref, setColsPref] = useState(1);
  useEffect(() => { try { const v = Number(localStorage.getItem(COLS_KEY)); if (v === 2 || v === 3) setColsPref(v); } catch {} }, []);
  const pickCols = (n: number) => { setColsPref(n); try { localStorage.setItem(COLS_KEY, String(n)); } catch {} };
  const maxCols = colsFit(winW);
  // One 1 / 2 / 3 setting for Results and the For you feed (11 Nov review).
  const cols = Math.min(colsPref, maxCols);
  const COL = COL_W[cols];
  const [selId, setSelId] = useState<number | null>(null);
  const [parcel, setParcel] = useState<ParcelHit | null>(null);
  const [hoverId, setHoverId] = useState<number | null>(null);
  // The report sheet (Comps / Build guidelines / Upside analysis) for a property.
  const [flow, setFlow] = useState<{ l: Listing; kind: FlowKind } | null>(null);
  // Deep link for reviews: /home?report=roi (or ub, reno) opens that report on one of Pedro's
  // Silver Lake lots (?lot=<index>, default 1467 Occidental Blvd); the Upside analysis
  // also reads ?scenario=<id> (components/report/upside/scenarios.ts).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), r = q.get("report");
    if (r !== "roi" && r !== "ub" && r !== "reno") return;
    const i = Number(q.get("lot") ?? 820), lot = LOTS[i] ? i : 820;
    const l = lotListing(LOTS[lot], lot);
    // the property is open behind the sheet, so the reports' Get comps reaches the split view
    setSoloL(l);
    setFlow({ l, kind: r });
  }, []);
  // Share (picked set, share modal) and saved Reports; see Share.tsx / Reports.tsx.
  const sh = useShare();
  const rp = useReports();
  const [shareL, setShareL] = useState<Listing | null>(null);
  const [compsCached, setCompsCached] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const keepT = useRef<any>(null);
  const { toast, show: showToast } = useToast();
  const navW = navX ? NAV_W.expanded : NAV_W.collapsed;
  // Filters: the bar, dropdowns and "All filters" panel filter what the pins and results show.
  const fs = useFilterState();
  const shown = useMemo(() => listings.filter(l => homeOk(l, fs.f)), [listings, fs.f]);
  const [sortBy, setSortBy] = useState<SortKey>("rel");
  const [sortOpen, setSortOpen] = useState(false);
  const results = useMemo(() => sortListings(shown, sortBy), [shown, sortBy]);
  // Saved searches / properties / alerts (components/SavedState.tsx + components/home/Saved.tsx).
  const sv = useSaved();
  const [soloL, setSoloL] = useState<Listing | null>(null); // a saved home from another area
  const ss = useSearchSheet({ F: fs.f, place, results, toast: showToast });
  const alerts = useAlerts({ toast: showToast });
  const [savedOpen, setSavedOpen] = useState(false);
  const [savedOut, setSavedOut] = useState(false);
  const closeSaved = () => { if (savedOut) return; setSavedOut(true); setTimeout(() => { setSavedOut(false); setSavedOpen(false); }, 190); };
  const picked = sv.props.filter(p => !p.seed);
  const active = view === "results" ? sv.active : null;
  // Search step (canvas `step === "search"`): the field's suggestion panel replaces the left column.
  const [searching, setSearching] = useState(false);
  // "Unsupported area" (`_unsupQ`): the searched area is outside Breezy's coverage, or
  // couldn't be found at all (`placed` false: no outline, camera stays put).
  const [unsup, setUnsup] = useState<{ label: string; placed: boolean } | null>(null);
  const unsupOn = view === "results" && !!unsup && !sv.active;

  useEffect(() => { setInset({ left: navW, top: 0, radius: 36 }); }, [navW, setInset]);
  useEffect(() => { if (ready) setHeat("roi"); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Outline the searched area only in results; fit the camera to it.
  const fit = (left: number) => {
    if (!map) return;
    // Several areas: fit the union of their boxes (`place.bbox` of the combined place).
    const bb = areas.length > 1 ? place.bbox : rings && rings.length ? ringBBox(rings) : place.bbox;
    if (bb) map.fitBounds([[bb[0], bb[1]], [bb[2], bb[3]]], { padding: { left: left + 40, right: 120, top: 100, bottom: 40 }, duration: 900, maxZoom: 14.4 });
    else map.flyTo({ center: place.center, zoom: 13.4, duration: 900 });
  };
  // The outline shows on Results; a drawn area (1 Dec) keeps its shape on For you too.
  useEffect(() => { setAreaRings((view === "results" || place.id.startsWith("draw:")) && !(unsup && !unsup.placed) ? rings : null); }, [view, rings, ready, setAreaRings, unsup, place.id]);
  const firstFit = useRef(false);
  const keepCam = useRef(0);
  useEffect(() => {
    if (!map || !ready) return;
    if (!firstFit.current) { firstFit.current = true; if (onboarded) return; }
    // The map handoff (J4) puts the camera where the phone had it.
    if (Date.now() < keepCam.current) return;
    // "Search this area" searched what's on screen: the camera stays where the user put it.
    if (place.kind === "area") return;
    fit(GAP + COL + GAP);
  }, [map, ready, place.id, rings]); // eslint-disable-line react-hooks/exhaustive-deps
  // Widening / narrowing the results column keeps the same spot in the middle of the
  // visible map (programmatic pan, so it never raises "Search this area").
  const prevCol = useRef(COL);
  useEffect(() => {
    const d = COL - prevCol.current; prevCol.current = COL;
    if (map && ready && d) map.panBy([-d / 2, 0], { duration: 450 });
  }, [COL]); // eslint-disable-line react-hooks/exhaustive-deps

  const sel = selId != null ? listings.find(l => l.id === selId) || null : parcel ? parcel.listing : soloL;
  const forYou = useMemo(() => {
    const on = Object.entries(picks).filter(([, v]) => v).map(([k]) => k);
    if (on.length) return listings.filter(l => on.includes(l.opp));
    // No picks: homes that tell the demo's story (2 Dec, Sigal: "see this house, here is its
    // build potential, and this is what the ROI can be"): room to build and an ROI worth
    // showing. A fixed half of them (hashed by id), so special pins still spread over a wide
    // search (15 Nov); topped up with the other story homes, then the rest, to ten.
    // Units in a building ("… No 206", "Monroe St   5") read 95%+ underbuilt off the whole lot: left out.
    const story = (l: Listing) => l.ub >= 35 && l.roi >= 25 && !/\s{2,}\S+$|\b(No|Unit|Apt)\s+\S+$|#/i.test(l.addr);
    const half = (l: Listing) => hashStr("fy:" + l.id) % 10 < 5;
    const some = listings.filter(l => story(l) && half(l));
    if (some.length >= 10) return some;
    const pick = new Set([...some, ...listings.filter(l => story(l) && !half(l)), ...listings.filter(l => !story(l))].slice(0, 10));
    return listings.filter(l => pick.has(l));
  }, [listings, picks]);
  // The hovered home: a listing, or a For you item (the Home walkthrough lights feed homes that aren't in the listings).
  const hover = hoverId != null ? listings.find(l => l.id === hoverId) || forYou.find(l => l.id === hoverId) || null : null;
  // Special pins (review feedback): only while Home's "For you" tab is showing. They
  // follow the feed's signal filter, and a pin reverts to a plain white pill once its
  // detail has been opened. Picked signals also limit which pins are on the map.
  const [homeTab, setHomeTab] = useState<string>("For you");
  const [fySignals, setFySignals] = useState<OppType[]>([]);
  const fyOn = view === "home" && homeTab === "For you";
  const sigFilter = fyOn && fySignals.length > 0;
  const signalIds = useMemo(() => fyOn ? new Set(forYou.filter(l => (!sigFilter || fySignals.includes(l.opp)) && !seen.has(l.id)).map(l => l.id)) : undefined, [fyOn, sigFilter, fySignals, forYou, seen]);
  const pinListings = useMemo(() => unsupOn ? [] : sigFilter ? shown.filter(l => fySignals.includes(l.opp)) : shown, [unsupOn, sigFilter, fySignals, shown]);
  // R4.3: homes the search filters leave out stay on the map as disabled pins (not the
  // For you signal filter, which picks a feed, not a search).
  const offListings = useMemo(() => unsupOn || sigFilter ? [] : listings.filter(l => !homeOk(l, fs.f)), [unsupOn, sigFilter, listings, fs.f]);

  const openListing = (id: number) => {
    if (id !== selId) alerts.close();
    setParcel(null); setSoloL(null); setSelId(id); setHoverId(null); setSearching(false);
    setSeen(s => new Set(s).add(id));
    const l = listings.find(x => x.id === id);
    if (l) frameSel(l);
  };
  // Recording mode (lib/reel.ts, shot list at /reel): ?open=hero opens the hero home once its pin
  // is on the map; ?heat=roi | ub starts with that heat layer on.
  const reelOpened = useRef(false);
  useEffect(() => {
    if (!isReel() || !ready || reelOpened.current) return;
    const q = new URLSearchParams(window.location.search);
    const h = q.get("heat");
    if (h === "roi" || h === "ub") setHeat(h);
    if (q.get("open") !== "hero") { reelOpened.current = true; return; }
    const hero = listings.find(l => l.apn === HERO.apn);
    if (!hero) return;
    reelOpened.current = true;
    setTimeout(() => openListing(hero.id), 900);
  }, [ready, listings]); // eslint-disable-line react-hooks/exhaustive-deps
  // Frame the selection in the free map space right of the detail panel (lib/map/frame.ts).
  const frameSel = (l: Listing | null, ring?: number[][], at?: [number, number]) => {
    if (!map) return;
    frameLot(map, { ring, at: at || [l!.lng, l!.lat], lotAc: l?.lotAc, left: GAP + COL + GAP + 420, top: BAR_BOTTOM });
  };
  const closeDetail = () => { alerts.close(); setSelId(null); setParcel(null); setSoloL(null); setCompsOn(false); setCompsOut(false); setExportOn(false); };
  // Create intent, set by the side nav (New buyer search / the Create button): the search
  // step asks the matching question, and what's picked next finishes the job.
  // buyer: the next area search ends on the Save search sheet.
  // underbuilt: the next area search shows results with the Underbuilt heat and "Build potential 40%+".
  // comps: the next address opens that property straight into comps.
  type Intent = "buyer" | "underbuilt" | "comps" | null;
  const intentRef = useRef<Intent>(null);
  const [intent, setIntentS] = useState<Intent>(null);
  const setIntent = (i: Intent) => { intentRef.current = i; setIntentS(i); };
  const setBuyer = (on: boolean) => setIntent(on ? "buyer" : null);
  const INTENT_PROMPT: Record<string, string> = { area: "Which area do you want to watch?", buyer: "Where is your buyer looking?", underbuilt: "Where should we look for underbuilt lots?", comps: "Which property do you want comps for?" };
  // Buyer-first wizard (components/home/BuyerWizard.tsx). On save: the buyer joins the contacts,
  // the criteria become the filters, the areas are searched, then the search is saved for that
  // buyer once its results are in (effect below), and the results show.
  const [buyerWiz, setBuyerWiz] = useState(false);
  // "Start a saved search" (2 Dec design sync, Ann's mobile picker): Create → Buyer search asks
  // first whether it's for a buyer or just an area. `areaOnly`: the same guide, no buyer.
  const [searchStart, setSearchStart] = useState(false);
  const [areaOnly, setAreaOnly] = useState(false);
  const startArea = () => {
    setSearchStart(false); setBuyerFor(null); setAreaOnly(true);
    sv.setActive(null); closeDetail(); setIntent("buyer");
    getStarted.go("buyer", "search", true);
    setTimeout(() => setSearching(true), 60);
  };
  // New buyer search, guided (27 Nov, team: "the highlight and tooltip version"): the modal only
  // picks the buyer; then the guided overlay (Coach) takes over on the map: the search field
  // ("Where is Maya looking?"), the suggestions, All filters, Save search, whose sheet opens with
  // the buyer already in "For". Every time, not only for Make Breezy yours' first one.
  // One or several buyers (27 Nov review): their faces sit in the search field while the guide
  // runs, the copy names them ("Where are Maya and Steve looking?"), the sheet lists them all.
  const [buyerFor, setBuyerFor] = useState<BuyerPick[] | null>(null);
  const bFirsts = (buyerFor || []).map(b => b.name.split(" ")[0]);
  const buyerFirst = !bFirsts.length ? "your buyer" : bFirsts.length === 1 ? bFirsts[0] : bFirsts.length === 2 ? `${bFirsts[0]} and ${bFirsts[1]}` : `${bFirsts[0]}, ${bFirsts[1]} and ${bFirsts.length - 2} more`;
  const buyerIs = bFirsts.length > 1 ? "are" : "is";
  const buyerPoss = bFirsts.length > 2 ? "your buyers'" : `${buyerFirst}'s`;
  const buyerShort = bFirsts.length > 1 ? bFirsts.slice(0, 2).join(" & ") + (bFirsts.length > 2 ? ` +${bFirsts.length - 2}` : "") : buyerFirst;
  const buyerFaces = buyerFor && buyerFor.length > 0 ? (
    <span title={buyerFor.map(b => b.name).join(", ")} style={{ flex: "none", display: "flex", alignItems: "center", marginLeft: 2 }}>
      {buyerFor.slice(0, 3).map((b, i) => <span key={b.name} style={{ marginLeft: i ? -5 : 0, borderRadius: 9999, boxShadow: "0 0 0 2px rgb(249,249,249)", display: "flex" }}><Avatar name={b.name} size={28} /></span>)}
      {buyerFor.length > 3 && <span style={{ marginLeft: -5, width: 28, height: 28, borderRadius: 9999, boxShadow: "0 0 0 2px rgb(249,249,249)", background: "rgb(18,18,18)", color: "rgb(253,252,252)", display: "flex", alignItems: "center", justifyContent: "center", font: "700 11px/1 var(--font-sans)" }}>+{buyerFor.length - 3}</span>}
    </span>
  ) : null;
  const pickBuyer = (bs: BuyerPick[]) => {
    bs.forEach(b => { if (b.isNew) sv.addContact(b.name); });
    setBuyerFor(bs); setBuyerWiz(false); setAreaOnly(false);
    sv.setActive(null); closeDetail(); setIntent("buyer");
    getStarted.go("buyer", "search", true);
    setTimeout(() => setSearching(true), 60);
  };
  const closeBuyerWiz = () => {
    setBuyerWiz(false);
    const g = getStarted.get();
    if (g.tour?.task === "buyer") { if (g.done.includes("buyer")) getStarted.end(); else getStarted.step("buyer", "create", ["wizard"]); }
  };
  const [buyerSave, setBuyerSave] = useState<BuyerResult | null>(null);
  const finishBuyer = async (r: BuyerResult) => {
    setBuyerWiz(false);
    if (r.buyer.isNew) sv.addContact(r.buyer.name);
    await commitAreas(r.areas, { keepFilters: true });
    fs.setF({ ...fDef(), ...r.f });
    setBuyerSave(r);
  };
  useEffect(() => {
    const r = buyerSave;
    if (!r) return;
    setBuyerSave(null);
    const crit = searchCriteria(fs.f, place.label.split(",")[0]);
    const id = "s" + Date.now(), firstSearch = !getStarted.get().done.includes("buyer");
    sv.addSearch({
      id, name: r.name, clients: [r.buyer.name], newN: 0, th: [0, 1, 2], photos: results.slice(0, 3).map(l => l.photos[0]),
      params: crit.params, chips: crit.chips, f: fs.f, place: { ...place, rings: undefined }, sq: place.label, when: "Today", notify: r.notify, freq: r.freq,
    });
    sv.setActive(id); // the results now belong to the saved search (its header in the field, no Save search)
    const first = r.buyer.name.split(" ")[0];
    // The first one completes Make Breezy yours' buyer task, whose own toast says it.
    if (!firstSearch) showToast(`Search saved for ${first} · ${results.length} match${results.length === 1 ? "" : "es"}${r.notify ? ` · ${r.freq.toLowerCase()} alerts` : ""}${r.shareWithBuyer ? `, sent to ${first} too` : ""}`, "positive");
  }, [buyerSave]); // eslint-disable-line react-hooks/exhaustive-deps
  const afterBuyerSearch = (was: Intent) => {
    // Recording mode: the brief's buyer criteria (3+ beds, single family, up to $2M) go on once the
    // area is picked (a new area search clears the filters), before the save sheet reads them.
    if (was === "buyer" && isReel()) fs.setF({ ...fDef(), bedMin: REEL_BUYER.beds, types: { [REEL_BUYER.ptype]: true }, st: { Active: true }, pHi: REEL_BUYER.maxPrice / 50000 });
    // The latest openSheet: the one in this closure still has the area from before the pick.
    if (was === "buyer" && getStarted.get().tour?.task !== "buyer") setTimeout(() => openSheetRef.current(), 450);
    if (was === "underbuilt") { setHeat("ub"); fs.setF(st => ({ ub: Math.max(st.ub || 0, 40) })); showToast("Showing lots with 40%+ build potential", "positive"); }
  };
  // Comps intent: once the picked property is open, go straight into comps.
  const compsNext = useRef(false);
  const goPlace = async (p: Place) => { setAddrHit(null); setAreaPill(false); closeDetail(); setSearching(false); setUnsup(null); setView("results"); await choosePlace(p); };
  // `_commitAreas`: results for the field's area(s); leaves the active saved search.
  // Each chip resolves to a Place (live geocoding / gazetteer; "Current location" via
  // geolocation), then they go to `chooseAreas` together (outlines + listings for all).
  // A new location search starts fresh (R4.7): every quick filter / All filters chip resets.
  // Saved searches (`goPlace`), Search this area, Draw area and addresses keep the filters.
  const commitAreas = async (list: Area[], o?: { keepFilters?: boolean }) => {
    if (!o?.keepFilters) fs.reset();
    let wasBuyer = intentRef.current; setIntent(null);
    // Make Breezy yours: the guide moves on to the results' next step.
    getStarted.step("buyer", "filters", ["search", "create"]); getStarted.step("underbuilt", "pick", ["search", "create"]);
    sv.setActive(null); closeDetail(); setAddrHit(null); setSearching(false); setView("results"); setUnsup(null); setAreaPill(false);
    const ps = await Promise.all(list.map(a => resolveArea(a, place.center)));
    const ok = ps.filter((p): p is Place => !!p);
    const missed = list.filter((_, k) => !ps[k]);
    if (!ok.length) { setUnsup({ label: list[list.length - 1].label, placed: false }); return; }
    if (missed.length) showToast("No results for " + missed.map(a => a.label.split(",")[0]).join(", "), "info");
    if (!ok.some(isCovered)) { wasBuyer = null; setUnsup({ label: ok[ok.length - 1].label, placed: true }); }
    await chooseAreas(ok);
    afterBuyerSearch(wasBuyer);
  };
  // An address suggestion opens that property on its own (`_openSolo`). Outside
  // coverage there's no property data: neutral "No property found" toast (sprint item).
  // An address search (25 Nov, William): its one matching property shows under the search
  // field instead of the results list (AddressResult), until another search or ×.
  const [addrHit, setAddrHit] = useState<{ l: Listing; q: string } | null>(null);
  const pickAddress = async (p: Place) => {
    sv.setActive(null);
    // Guided comps (18 Nov review): the property opens on its own; the guide then points at Get comps.
    compsNext.current = intentRef.current === "comps" && getStarted.get().tour?.task !== "comps"; setIntent(null);
    getStarted.step("comps", "run", ["search", "create"]);
    const [lng, lat] = p.center;
    // The parcel matching the address (house number + street), not just the nearest lot.
    const l = isCovered(p) ? await listingForAddress("addr:" + p.id, p.name || p.label, p.center, p.label.split(", ").slice(1, 2).join("")) : null;
    if (!l) { compsNext.current = false; return showToast("No property found", "info"); }
    // A real lot keeps its own spot and address; a generated home takes the searched ones.
    const hit = l.apn ? l : { ...l, lng, lat, addr: p.name };
    setAddrHit({ l: hit, q: p.name || p.label.split(",")[0] });
    setSearching(false); setAreaPill(false);
    openSavedProp(hit);
  };
  // `onClearSearch` from the search step: back to Home with no area query.
  const clearSearch = () => { setAddrHit(null); setAreaPill(false); sv.setActive(null); closeDetail(); setUnsup(null); setView("home"); setSortOpen(false); setSavedOpen(false); };
  const fieldAreas: Area[] = view !== "results" || addrHit ? [] : unsup && !unsup.placed ? [{ label: unsup.label }] : areas.map(p => ({ label: p.label, place: p }));
  const multi = areas.length > 1;
  const areaMeta = multi ? areas.map(a => a.label.split(",")[0]).slice(0, -1).join(", ") + " & " + areas[areas.length - 1].label.split(",")[0] : place.label;
  // Saved home: open it in place when it's in this area's listings, otherwise on its own.
  const openSavedProp = (l: Listing) => {
    const hit = listings.find(x => propKey(x) === propKey(l));
    if (hit) return openListing(hit.id);
    alerts.close(); setParcel(null); setSelId(null); setHoverId(null); setSoloL(l);
    frameSel(l);
  };
  // `openSearch`: results for the search's area and filters, with it as the active search.
  const openSearch = async (x: SavedSearch) => {
    setAddrHit(null); sv.setActive(x.id);
    fs.setF(x.f || seedFilters(x.params));
    if (x.place) return goPlace(x.place);
    const r = await searchPlaces(x.sq);
    if (r[0]) goPlace(r[0]); else { setView("results"); showToast("No results for " + x.sq, "info"); }
  };
  // `onClearActive`
  const clearActive = () => { setAddrHit(null); sv.setActive(null); ss.close(); closeDetail(); setView("home"); setSortOpen(false); setSavedOpen(false); };
  // `onSaveSearch` / `onFooterSearch` / `onManageSearch`: the sheet replaces any open dropdown, panel or sort menu.
  const openSheet = (s?: SavedSearch | null) => {
    fs.setDd(null); if (fs.fd) fs.closePanel(); setSortOpen(false); setSavedOpen(false);
    if (s) ss.openManage(s); else ss.openNew(buyerFor ? buyerFor.map(b => b.name) : [], buyerFor ? `${bFirsts.length > 1 ? buyerShort : buyerShort + "'s search"} · ${fieldAreas.map(a => a.label.split(",")[0]).slice(0, 2).join(" & ") || place.label.split(",")[0]}` : "");
  };
  const openSheetRef = useRef(openSheet); openSheetRef.current = openSheet;

  // Share (`onShareProp` / `onSharePicked`): one property, or the picked set from the saved store.
  const shareOne = (l: Listing) => { setShareL(l); sh.shareProp(l.id); };
  const shareItems = sh.only != null ? (shareL ? [shareL] : []) : picked.map(p => p.l);
  // A comps report that has already been run reopens on its result (sprint item).
  const openFlow = (l: Listing, kind: FlowKind) => { setFromReports(false); if (kind === "ub" || kind === "roi") rp.saveRun(l, kind); setCompsCached(rp.has(l)); setFlow({ l, kind }); if (kind === "ub") getStarted.complete("underbuilt"); };
  // Reports page (30 Nov): a saved report reopens whole, already paid for (no allowance spent);
  // "Back to reports" then returns to the page.
  const [fromReports, setFromReports] = useState(false);
  const backToReports = () => { if (fromReports) { setFromReports(false); rp.show(); } };
  const openSavedReport = (r: Report) => {
    rp.close(); setFromReports(true);
    if (r.kind === "area" && r.comps) return setAreaComps({ title: r.title || "", comps: r.comps, center: r.center || [r.l.lng, r.l.lat] });
    // A comps report always opens the comps split view (17 Dec, William: "always"): the map
    // behind, the subject on the left (collapsible), the comps on the right; never the old
    // Comps sheet. It has run, so it reopens whole (no review, no spend).
    if (r.kind === "comps") { setFromReports(false); setView("home"); setSearching(false); phoneCompsNext.current = true; openSavedProp(r.l); return; }
    billing.own(reportKey(r.l)); // saved = unlocked: it reopens without costing a report
    setFlow({ l: r.l, kind: r.kind as FlowKind });
  };
  // Paywall, "Locked tile" lock style (Dev menu): a locked Max build / Profit potential tile
  // opens the upsell (or a credit confirmation) over the map instead of a veiled report.
  const ent = useEntitlements();
  const openReport = (l: Listing, kind: "ub" | "roi") => {
    const f = kind === "ub" ? "maxBuild" as const : "roi" as const, key = reportKey(l), a = accessNow(f, key);
    // Every report that costs one goes through the unlock dialog first (23 Dec, mobile "Unlock
    // reports"): confirm with reports left, buy when none are left, restart a lapsed plan.
    if (ent.s.lockStyle !== "tile" || (a !== "allowance" && a !== "locked" && a !== "plan" && a !== "credit")) return openFlow(l, kind);
    paywall.open({ kind: "unlock", feature: f, key, then: () => openFlow(l, kind) });
  };
  // A saved ROI report is read-only in Reports; "Edit on the property" opens the same version on
  // the property, docked beside it, where the assumptions can change (Julia, 16 Dec).
  const editRoi = (l: Listing, v: RoiView) => {
    const k = dealKey(l, v.scen); saveDeal(k, v.deal); setActiveVersion(k, v.id); saveV2Scenario(v.scen);
    setFlow(null); setFromReports(false); openSavedProp(l);
    setTimeout(() => openFlow(l, "roi"), 700);
  };
  const openComps = (l: Listing) => openFlow(l, "comps");

  const detailOpen = !!sel;
  const [ctlPanel, setCtlPanel] = useState(false); // Layers / map key open: the promo card steps aside

  // ---- Comps interaction 2.0 (Get comps in the detail panel) ----
  // The detail panel slides left over the results column and gains the comps estimate
  // (Home / Lot price, Set your estimate); the comps list slides in from the right, in
  // two columns; the map stays open in between with a pin per comp. Other entry points
  // (report tabs, saved reports) still open the report sheet.
  const [compsOn, setCompsOn] = useState(false);
  const [compsOut, setCompsOut] = useState(false);
  const [compsReveal, setCompsReveal] = useState(true);
  // Comps follow the search's own filters (fs.f): the filter bar slides left with the
  // detail panel and stays above it, so editing a filter edits the comps too.
  const cm = useComps(compsOn && sel ? sel : null, compsReveal, fs.f);
  const compsShift0 = compsOn && !compsOut;
  // A report docked beside the detail panel (25 Nov, William): Build guidelines, Renovation
  // comps and Upside analysis open in one panel that fills the width right of the property
  // (slid left, as in comps), over the map; the property panel can collapse to the compact
  // card and the report can be minimised to show the map. Saved comps reports keep the sheet.
  const rptDock = !!flow && flow.kind !== "comps" && !!sel && sel.id === flow.l.id && sel.addr === flow.l.addr;
  const [rptMin, setRptMin] = useState(false);
  const [rptLeaving, setRptLeaving] = useState(false);
  // The report Get comps slid away (its tab, for its property): closing comps brings it back.
  const rptBack = useRef<{ kind: FlowKind; key: string } | null>(null);
  const rptShift = rptDock && !compsOn;
  // Everything that slides the property left (comps, or a docked report).
  const compsShift = compsShift0;
  const leftShift = compsShift0 || rptShift;
  // Manual comps, still setting up: the filters hang under the compact subject card, the
  // map shows the area (radius or a drawn shape) and there's no comps panel until
  // "Find n comps".
  const setup = compsShift && !!cm.key && cm.setup;
  const sideOn = compsShift && !setup;
  // The export sheet ("Set price estimate").
  const [exportOn, setExportOn] = useState(false);
  // The subject collapsed to a compact card (SubjectMini, exploration 17 Nov). Starts
  // collapsed on windows wider than 1440, where the list gets its third column.
  const [subjMin, setSubjMin] = useState(false);
  const subjMini = (compsShift && (subjMin || setup)) || (rptShift && subjMin);
  // Comps list columns: 3 on windows wider than 1440 (17 Nov) while the subject is the
  // compact card (or the window fits the full panel too), 2 from 1360, else 1.
  // The comps panel's width (17 Nov review: more room for the cards, and resizable). By
  // default about half the map area (~700 px at 1470, two wide columns); dragging its
  // left edge sets it (kept in localStorage `bz-comps-w`, double-click resets). It never
  // eats the subject or the map controls. Columns follow the width: 3 from 840 px, 2 from 540.
  const [sideUser, setSideUser] = useState<number | null>(null);
  useEffect(() => { try { const v = Number(localStorage.getItem("bz-comps-w")); if (v > 0) setSideUser(v); } catch {} }, []);
  const mapW = winW - navW;
  const sideMax = Math.max(360, mapW - (GAP + (subjMin ? MINI_W : 420) + GAP) - 120 - GAP);
  const SIDE_W = Math.round(Math.min(sideMax, Math.max(360, sideUser ?? mapW * 0.5)));
  const sideCols: 1 | 2 | 3 = SIDE_W >= 840 ? 3 : SIDE_W >= 540 ? 2 : 1;
  const saveSideW = (w: number | null) => { setSideUser(w); try { if (w == null) localStorage.removeItem("bz-comps-w"); else localStorage.setItem("bz-comps-w", String(Math.round(w))); } catch {} };
  // Comps mode: the map controls sit on the left, anchored to the subject card / panel.
  const SUBJ_RIGHT = GAP + (subjMini ? MINI_W : 420) + GAP;
  const DETAIL_X = leftShift ? GAP : GAP + COL + GAP;
  // The docked report's left edge: right of the property panel (or its compact card).
  const RPT_LEFT = GAP + (subjMini ? MINI_W : 420) + GAP;
  // Comps mode: the detail panel (now the subject) drops under the filter bar.
  const DETAIL_TOP = compsShift && !setup ? BAR_BOTTOM : GAP;
  const fCount = useMemo(() => { const d = fDims(fs.f); return (Object.keys(d) as (keyof typeof d)[]).filter(k => d[k].on && !(k === "price" && d.status.on)).length; }, [fs.f]);
  const compCount = (F: Filters) => { if (!sel) return 0; const x = compsFor(asReviewed(sel), cm.radius, F, cm.area); return x.sold.length + x.active.length; };
  const selKey = sel ? `${sel.id}|${sel.addr}` : "";
  // Another property (pin, parcel, saved home) leaves comps.
  useEffect(() => {
    setCompsOn(false); setCompsOut(false); setExportOn(false); setCompsAsk(null); setSubjMin(false); setRptMin(false); rptBack.current = null;
    if (flow && flow.kind !== "comps" && (!sel || sel.id !== flow.l.id || sel.addr !== flow.l.addr)) setFlow(null);
  }, [selKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // A resized comps panel reframes the comps once the new width has rendered.
  const [reframe, setReframe] = useState(0);
  useEffect(() => { if (reframe && compsShift && sel && cm.key) frameComps(sel); }, [reframe]); // eslint-disable-line react-hooks/exhaustive-deps
  // Collapsing / expanding the subject reframes the comps in the map space it leaves.
  useEffect(() => { if (compsShift && sel && cm.key) frameComps(sel); }, [subjMin]); // eslint-disable-line react-hooks/exhaustive-deps
  // Frame the subject and every comp in the open map between the two panels.
  const frameComps = (l: Listing) => {
    if (!map) return;
    const pts = [[l.lng, l.lat], ...cm.all.map(compLngLat), ...(cm.area || [])];
    // No comp yet (or none match): frame the radius circle instead.
    if (!cm.all.length && !cm.area) {
      const dLat = cm.radius / 69.05, dLng = dLat / Math.cos(l.lat * Math.PI / 180);
      pts.push([l.lng - dLng, l.lat - dLat], [l.lng + dLng, l.lat + dLat]);
    }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], {
      padding: { left: GAP + (subjMini || setup ? MINI_W + GAP + 24 : 420 + GAP + 40), right: (setup ? 0 : SIDE_W + GAP) + GAP + 40, top: setup ? 48 : 84, bottom: 96 }, maxZoom: 16.5, duration: 1100, essential: true,
    });
  };
  // First Get comps on a property, as on mobile (17 Nov): review the subject's figures
  // (CompsReview), then choose (CompsChoice): the AI picks, or set the comps up by hand.
  const [compsAsk, setCompsAsk] = useState<null | "review" | "choice">(null);
  const openCompsMode = () => {
    if (!sel) return;
    // No trial / plan: Get comps stops at the press with the Agents Pro offer (review).
    if (!ent.planOn) { paywall.open({ kind: "offer", feature: "comps" }); return; }
    if (!rp.has(sel) && !compsOn) { setCompsAsk("review"); return; }
    startComps(isCompsManual(sel));
  };
  /** `whole`: comps picked up from the iPhone open as they were (no subject review, no long load). */
  const startComps = (manual: boolean, whole = false) => {
    if (!sel) return;
    setCompsAsk(null); setCompsManual(sel, manual); setSubjMin(manual || winW > 1440);
    // Manual: the filter panel opens under the subject card, on the search's filters.
    if (manual) fs.openPanel(); else if (fs.fd) fs.closePanel();
    alerts.close(); setHoverId(null); fs.setDd(null); setSortOpen(false); setAreaPill(false);
    setCompsReveal(!whole && !rp.has(sel) && !manual); setCompsOut(false); setCompsOn(true);
    // A report docked beside the property (any tab, any Get comps: the report's or the detail
    // panel's) slides away now that the comps parameters are set, revealing the split view.
    if (flow && flow.kind !== "comps") {
      rptBack.current = { kind: flow.kind, key: `${sel.id}|${sel.addr}` };
      setRptLeaving(true);
      setTimeout(() => { setFlow(null); setRptLeaving(false); setRptMin(false); }, 560);
    }
  };
  // Create → Run comps: the property just picked opens, then slides into comps.
  useEffect(() => {
    if (!compsNext.current || !sel) return;
    compsNext.current = false;
    const t = setTimeout(openCompsMode, 600);
    return () => clearTimeout(t);
  }, [selKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Comps picked up from the iPhone (handoff J3 / Continue from your iPhone): the property
  // opens, then slides straight into its comps, already run.
  const phoneCompsNext = useRef(false);
  useEffect(() => {
    if (!phoneCompsNext.current || !sel) return;
    phoneCompsNext.current = false;
    const t = setTimeout(() => { if (!ent.planOn) paywall.open({ kind: "offer", feature: "comps" }); else startComps(false, true); }, 650);
    return () => clearTimeout(t);
  }, [selKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Frame once the session (and so its comps) exists.
  useEffect(() => { if (compsOn && !compsOut && sel && cm.key) frameComps(sel); }, [compsOn, cm.key]); // eslint-disable-line react-hooks/exhaustive-deps
  // New filters or radius: reframe once the new comps are known.
  const pkey = cm.radius + JSON.stringify(fs.f) + JSON.stringify(cm.area) + cm.setup;
  const firstP = useRef(pkey);
  useEffect(() => { if (firstP.current === pkey) return; firstP.current = pkey; if (compsOn && !compsOut && sel && cm.key) frameComps(sel); }, [pkey]); // eslint-disable-line react-hooks/exhaustive-deps
  const closeComps = () => {
    if (!compsOn || compsOut) return;
    setCompsOut(true); cm.setHoverC(null); if (fs.fd) fs.closePanel();
    if (sel) frameSel(sel);
    setTimeout(() => { setCompsOn(false); setCompsOut(false); }, 380);
    // Comps opened from a docked report: the report comes back on the tab it was on (it has
    // run, so it reopens whole, and an unlocked report doesn't spend again).
    const back = rptBack.current; rptBack.current = null;
    if (back && sel && back.key === `${sel.id}|${sel.addr}`) setTimeout(() => { setRptMin(false); setFlow({ l: sel, kind: back.kind }); }, 300);
  };
  // Escape leaves comps (a dialog inside claims Escape first, in the capture phase).
  useEffect(() => {
    if (!compsOn) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented && !exportOn) closeComps(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  // The first run saves the comps report, like the report sheet did.
  const wasLoading = useRef(false);
  useEffect(() => {
    if (cm.loading) { wasLoading.current = true; return; }
    if (!wasLoading.current || !sel || !compsOn) return;
    wasLoading.current = false;
    if (!rp.has(sel)) { rp.save(sel); showToast("Report saved to Reports"); }
    getStarted.complete("comps");
  }, [cm.loading]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- "Search this area" (Expedia-style pill, top centre of the map under the filter bar) ----
  // After a user pan / zoom (drag, scroll, pinch, keyboard or the zoom buttons; never the
  // app's own fitBounds / easeTo), the pill shows when the middle of the visible map has
  // left the searched area, or when more than half of the visible map has no pins
  // (CLAUDE.md open item). Clicking it searches the visible viewport: listings regenerate
  // for that box (deterministic per box), the field reads "Map area", and the outline is
  // cleared (the inner-glow edge is kept for real boundaries; a box around the whole
  // screen would just read as a vignette).
  const [areaPill, setAreaPill] = useState(false);
  const visRect = () => {
    const c = map!.getContainer();
    return { x0: GAP + COL + GAP + (detailOpen ? 420 + GAP : 0), y0: BAR_BOTTOM, x1: c.clientWidth, y1: c.clientHeight };
  };
  const needsArea = () => {
    if (!map || searching || unsupOn && !unsup?.placed) return false;
    const r = visRect();
    if (r.x1 - r.x0 < 200 || r.y1 - r.y0 < 200) return false;
    const mid = map.unproject([(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2]);
    const pt: LngLat = [mid.lng, mid.lat];
    const bb = place.bbox;
    const inArea = rings && rings.length && areas.length === 1 ? pointInRings(pt, rings)
      : bb ? pt[0] >= bb[0] && pt[0] <= bb[2] && pt[1] >= bb[1] && pt[1] <= bb[3] : true;
    if (!inArea) return true;
    // Emptiness: split the visible map into a 4 × 3 grid and count cells with no pin.
    const NX = 4, NY = 3, hit = new Set<number>();
    pinListings.forEach(l => {
      const p = map.project([l.lng, l.lat]);
      if (p.x < r.x0 || p.x >= r.x1 || p.y < r.y0 || p.y >= r.y1) return;
      hit.add(Math.floor((p.x - r.x0) / ((r.x1 - r.x0) / NX)) + NX * Math.floor((p.y - r.y0) / ((r.y1 - r.y0) / NY)));
    });
    return hit.size < (NX * NY) / 2;
  };
  const needsRef = useRef(needsArea);
  needsRef.current = needsArea;
  useEffect(() => {
    if (!map) return;
    // Drags carry `originalEvent`; scroll / pinch / keyboard zoom are eased and don't, so a
    // wheel, touch or key on the map marks the next ~600 ms of camera moves as the user's.
    let user = false, intent = 0;
    const mark = () => { intent = Date.now() + 600; };
    const el = map.getCanvasContainer();
    const start = (e: any) => { user = !!(e.originalEvent || e.bzUser) || Date.now() < intent; };
    const end = (e: any) => { if (user || e.originalEvent || e.bzUser) setAreaPill(needsRef.current()); user = false; };
    map.on("movestart", start); map.on("moveend", end);
    el.addEventListener("wheel", mark, { passive: true }); el.addEventListener("touchstart", mark, { passive: true }); el.addEventListener("keydown", mark);
    return () => {
      map.off("movestart", start); map.off("moveend", end);
      el.removeEventListener("wheel", mark); el.removeEventListener("touchstart", mark); el.removeEventListener("keydown", mark);
    };
  }, [map]);
  const searchThisArea = () => {
    if (!map) return;
    setAddrHit(null);
    const r = visRect();
    const a = map.unproject([r.x0, r.y0]), b = map.unproject([r.x1, r.y1]);
    const bb: BBox = [Math.min(a.lng, b.lng), Math.min(a.lat, b.lat), Math.max(a.lng, b.lng), Math.max(a.lat, b.lat)];
    const p = viewportPlace(bb);
    setAreaPill(false); sv.setActive(null); closeDetail(); setSearching(false); setSortOpen(false);
    // On Home's For you tab the search stays there (review comment): the feed and its
    // special pins refresh for the newly searched area. Elsewhere it opens Results.
    if (!fyOn) setView("results");
    // A map area is searched wherever it is: the demo listings and heat cover the whole US
    // (15 Nov). Named places keep the coverage check.
    setUnsup(null);
    chooseAreas([p]);
  };
  // "Draw area" (1 Dec review: the pill becomes a dual button that also houses the custom
  // area). Press and drag round the streets you want (the map stops panning, the wheel still
  // zooms), release: the search is the homes inside the shape, outlined with the inner-glow
  // edge; the camera stays put. Escape or Cancel leaves the search as it was.
  const [drawing, setDrawing] = useState(false);
  const searchDrawn = (area: LngLat[]) => {
    setDrawing(false); setAddrHit(null);
    setAreaPill(false); sv.setActive(null); closeDetail(); setSearching(false); setSortOpen(false);
    // Always on the panel (1 Dec review): the homes inside the shape, under "Drawn area" in the field.
    setView("results");
    setUnsup(null);
    chooseAreas([drawnPlace(area)]);
  };

  // ---- "Create comps" (Results footer, Sold filter on): a comps report from the sold results ----
  const soldOn = !!fs.f.st["Recently sold"];
  const soldResults = useMemo(() => results.filter(l => l.status === "Sold"), [results]);
  const [areaComps, setAreaComps] = useState<AreaReport | null>(null);
  const createComps = () => {
    setFromReports(false);
    if (!soldResults.length) return;
    setAreaComps({ title: active ? active.name : multi ? areaMeta : place.label.split(",")[0], comps: soldResults, center: place.center });
  };
  // Sheets stacked over the results column (`depth`): the save-search sheet or "All
  // filters" on top, the saved-properties sheet under it. Each one steps the column back.
  const svOn = savedOpen && picked.length > 0 && !savedOut;
  const topOn = (view === "results" && ((!!fs.fd && !fs.panelOut) || ss.on)) || false;
  const depth = (svOn ? 1 : 0) + (topOn ? 1 : 0);
  const layerOn = depth > 0;
  // A drawn area is the search: the pill stays up with Redraw (the field's × clears it).
  const drawnOn = place.id.startsWith("draw:") && areas.length === 1;
  // The field's × clears the drawn area too (1 Dec review: no separate Clear drawing on the
  // map): the shape and its outline go, and the map's own homes come back for what's on screen.
  const clearDrawn = () => {
    if (!drawnOn || !map) return;
    const r = visRect();
    const a = map.unproject([r.x0, r.y0]), b = map.unproject([r.x1, r.y1]);
    chooseAreas([viewportPlace([Math.min(a.lng, b.lng), Math.min(a.lat, b.lat), Math.max(a.lng, b.lng), Math.max(a.lat, b.lat)])]);
  };
  const pillOn = (areaPill || drawing || drawnOn) && !compsOn && !detailOpen && !searching && !flow && !areaComps && !layerOn && !savedOpen && !rp.open;
  // Anything that hides the pill (a search, a sheet, comps…) also ends a drawing.
  useEffect(() => { if (drawing && !pillOn) setDrawing(false); }, [drawing, pillOn]);
  const layerBack = () => { if (fs.fd) fs.closePanel(); if (ss.open) ss.requestClose(); if (savedOpen) closeSaved(); };
  // ---- Make Breezy yours (18 Nov): the mobile activation wizard, on web ----
  // Four tasks worth 10 contact credits each (lib/getStarted.ts). Each is earned whenever
  // it's done; the guided version dims the screen round the next thing to press (Coach).
  const gs = useGetStarted();
  const tour = gs.tour;
  // ---- Mobile → web handoff (2 Dec; Figma "Mobile → Web journeys", lib/handoff/journeys.ts) ----
  // Logged in with the iPhone: the approval said where the phone left off, and Home opens there
  // (the Figma's "To design" web screens), with "Picked up where you left off" pinned to it.
  // The phone checklist's 5th task ("Open Breezy on your computer", +5 contacts) is earned. The
  // checklist nudge stays shut: the callout's "Show me around" leads into it instead.
  const phone = useMemo(() => phoneSession(), []);
  const [land, setLand] = useState<Landing | null>(null);
  const [tip, setTip] = useState<(Tip & { onTour?: () => void }) | null>(null);
  useEffect(() => {
    const L = handoffLanding.take();
    if (!L) return;
    try { sessionStorage.setItem(NUDGE_KEY, "1"); } catch {}
    // Logged in from the iPhone: that agent is already on a plan there, so no entry paywall here.
    if (entryOf(billing.get()) === "new") billing.startTrial();
    setLand(L);
  }, []);
  const showAround = () => { setTip(null); getStarted.show(true); };
  const [welcome, setWelcome] = useState<Welcome | null>(null);
  /** The comps in progress on the phone, opened here as they were. */
  const continueComps = () => {
    const l = phone.comps;
    if (!l) return;
    phoneContinue.set(); setContOff(true);
    setView("home"); setSearching(false); if (rp.open) rp.close();
    phoneCompsNext.current = true;
    openSavedProp(l);
  };
  useEffect(() => {
    if (!land || !(ready || offline)) return;
    const L = land; setLand(null);
    const earned = getStarted.earnDesktop() ? DESKTOP_CREDITS : undefined;
    const later = (f: () => void, ms: number) => setTimeout(f, ms);
    switch (L.from) {
      case "checklist": {
        const next = getStarted.get().done.length < 4 ? ["Set up a buyer search", "Contact an owner", "Run your first comp", "Find underbuilt lots"][["buyer", "contact", "comps", "underbuilt"].findIndex(k => !getStarted.get().done.includes(k as Task))] : null;
        // Every journey lands with "Welcome to web" (16 Dec): the checklist opens once it's closed.
        later(() => setWelcome({ art: "/iso/alerts.png", credits: earned, cont: next ? "Continue my checklist" : "Open my checklist",
          body: `Your checklist came with you, and opening Breezy here was its last iPhone task.${next ? ` Next up: ${next}.` : ""}${TOUR_TAIL}`, after: () => getStarted.show(true) }), 900);
        break;
      }
      case "reports": {
        const r = phone.compsReport;
        if (r) openSavedReport(r);
        later(() => setWelcome({ art: "/iso/comps.png", credits: earned, cont: "Continue my report",
          body: `The comps report for ${r?.l.addr || "the home"} you saved on your iPhone is open, with room to edit and send it. All ${phone.reports.length} of your reports are in Reports.${TOUR_TAIL}` }), 1600);
        break;
      }
      case "comps": {
        // 17 Dec (team): the comps open as they were on the phone, then, before leaving the agent
        // on them, "Welcome to web": continue the comps, or take the tour (WelcomeWeb).
        phoneContinue.set(); setContOff(true);
        continueComps();
        later(() => setWelcome({ art: "/iso/comps.png", credits: earned, cont: "Continue my comps",
          body: `Your ${phone.nComps} comps for ${phone.comps?.addr || "this home"} came with you, now side by side on a full-size map.${TOUR_TAIL}` }), 2600);
        break;
      }
      case "map": {
        keepCam.current = Date.now() + 4000;
        setHeat(PHONE_MAP.heat);
        fs.setF({ ...fDef(), ...PHONE_MAP.f });
        goPlace(DEFAULT_PLACE).then(() => map?.flyTo({ center: PHONE_MAP.center, zoom: PHONE_MAP.zoom, padding: { left: GAP + COL + GAP, right: 0, top: BAR_BOTTOM, bottom: 0 }, duration: 1200, essential: true }));
        later(() => setWelcome({ art: "/nav/map-iso.png", credits: earned, cont: "Continue on the map",
          body: `Silver Lake, with the filters you had on your iPhone (ROI 30%+, Build potential 40%+) and the same zoom. Every home they match is in the list.${TOUR_TAIL}` }), 1800);
        break;
      }
      case "underbuilt": {
        const l = phone.ub;
        if (l) { setSoloL(l); setFlow({ l, kind: "ub" }); }
        later(() => setWelcome({ art: "/iso/build.png", credits: earned, cont: "Continue my report",
          body: `The Max build for ${l?.addr || "this lot"} you were reading on your iPhone is open beside the property. It's already unlocked, so it doesn't use a report.${TOUR_TAIL}` }), 1800);
        break;
      }
      default:
        later(() => setWelcome({ art: "/iso/alerts.png", credits: earned, cont: "Start exploring",
          body: `Your saved homes, searches and reports from your iPhone are all here, on the big map.${TOUR_TAIL}` }), 700);
    }
  }, [land, ready, offline]); // eslint-disable-line react-hooks/exhaustive-deps
  // "Continue from your iPhone" (the other way in): the phone's comps in progress, at the top of Home.
  const [contOff, setContOff] = useState(true);
  // Not for a new web sign-up (18 Dec): they have nothing on an iPhone to continue; nor in recording mode.
  useEffect(() => { let web = false; try { web = !!sessionStorage.getItem("bz-web-signup"); } catch {} setContOff(web || phoneContinue.done() || isReel()); }, []);
  const contCard = !contOff && phone.comps && phone.compsReport && view === "home"
    ? <ContinueFromPhone l={phone.comps} n={phone.nComps} at={phone.compsReport.at} onContinue={continueComps} onDismiss={() => { phoneContinue.set(); setContOff(true); }} />
    : null;
  // The nudge (25 Nov, William): the prototype always plays as a first visit, onboarding
  // first, then Home opens with the Make Breezy yours checklist beside the nav, so the
  // actions to discover are the first thing seen. Once per session (and again after a
  // reset or Restart onboarding); not on review deep links (?report=).
  // A new web sign-up (18 Dec, the web onboarding after mobile): the paywall opens as Home
  // lands and can't be dismissed (Jimsy: new users get in only with the free trial; the map
  // stays visible behind it). Once the trial starts, "Your Market Radar is set up" turns on
  // the email alerts, then Make Breezy yours opens. bz-signup: "paywall" → "alerts" → gone.
  // First the freebie tour on the For you cards (18 Dec toolbar comments: on Home, before the
  // paywall; bz-signup "tour"), then the paywall.
  const [radarAsk, setRadarAsk] = useState<{ area: string; n: number } | null>(null);
  const [homeTour, setHomeTour] = useState(false);
  const signupInfo = () => { let info = { area: place.name, n: 1 }; try { info = { ...info, ...JSON.parse(sessionStorage.getItem("bz-radar") || "{}") }; } catch {} return info; };
  const signupPaywall = (delay = 700) => setTimeout(() => paywall.open({ kind: "offer", gate: "new", then: () => {
    try { sessionStorage.setItem("bz-signup", "alerts"); } catch {}
    setTimeout(() => setRadarAsk(signupInfo()), 900);
  } }), delay);
  useEffect(() => {
    // A jump from the Journeys panel (?j=) sets its own state: don't replay a leftover sign-up step over it.
    if (new URLSearchParams(location.search).get("j")) return;
    let st: string | null = null;
    try { st = sessionStorage.getItem("bz-signup"); } catch {}
    if (st === "alerts") { setRadarAsk(signupInfo()); return; }
    if (st === "tour") { const t = setTimeout(() => setHomeTour(true), 1400); return () => clearTimeout(t); }
    if (st !== "paywall") return;
    const t = signupPaywall();
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // On the Free trial plan (Journeys panel) the sign-up is already trialing: no paywall, straight to the alerts.
  const homeTourDone = () => {
    setHomeTour(false);
    let trial = false; try { trial = !!sessionStorage.getItem("bz-signup-trial"); } catch {}
    if (trial) { try { sessionStorage.setItem("bz-signup", "alerts"); } catch {} setTimeout(() => setRadarAsk(signupInfo()), 500); return; }
    try { sessionStorage.setItem("bz-signup", "paywall"); } catch {} signupPaywall(400);
  };
  const [tourAt, setTourAt] = useState(0);
  const [radarPrompt, setRadarPrompt] = useState(false);
  // Trial ended or churned (16 Dec sync, Jimsy): the entry paywall below (gate "lapsed") comes up on
  // each session's first visit, with its × into exploration mode. The Journeys panel's locked
  // returning user opens it directly.
  const lapsedPaywall = (delay = 900) => setTimeout(() => paywall.open({ kind: "offer", gate: "lapsed" }), delay);
  const radarDone = (on: boolean) => {
    setRadarAsk(null);
    try { sessionStorage.removeItem("bz-signup"); sessionStorage.setItem(NUDGE_KEY, "1"); } catch {}
    if (on) showToast(`Email alerts on · We'll write to ${user.email}`, "positive");
    setTimeout(() => { if (!paywall.isOpen()) getStarted.show(true); }, on ? 1400 : 400);
  };
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("report")) return;
    // A new user meets the entry paywall first; the checklist follows once the trial starts (below).
    if (entryOf(billing.get()) === "new") return;
    try { if (sessionStorage.getItem("bz-signup")) return; } catch {} // a new sign-up: the paywall, then the radar alerts, open the checklist
    try { if (sessionStorage.getItem(NUDGE_KEY)) return; sessionStorage.setItem(NUDGE_KEY, "1"); } catch {}
    // Not over the holiday gift (an existing subscriber's first thing on login, components/billing/HolidayClaim).
    const t = setTimeout(() => { const g = getStarted.get(); if (!g.tour && g.done.length < 4 && !paywall.isOpen()) getStarted.show(true); }, 1100);
    return () => clearTimeout(t);
  }, []);
  // The entry paywall (21 Dec; 16 Dec design sync, James): a new user (never on a trial, nothing
  // bought) only gets in by starting the free trial or buying reports, so it can't be closed;
  // the home stays visible, blurred, behind it. A lapsed user (trial ended, cancelled) sees it
  // on every visit (once per session) and closes it into exploration mode. Not on review deep
  // links (?report=) or an iPhone handoff (that user already has a plan on the phone).
  const entry = entryOf(ent.s);
  // Starts unset: the first render uses the server snapshot (a new user), not this browser's state.
  const entryWas = useRef<ReturnType<typeof entryOf> | undefined>(undefined);
  useEffect(() => {
    if (land) return;
    // Review deep links (?report=) open straight on the report: give a new visitor the trial.
    if (new URLSearchParams(window.location.search).get("report")) { if (entryOf(billing.get()) === "new") billing.startTrial(); return; }
    const e = entryOf(billing.get());
    if (!e) return;
    // A web sign-up from the onboarding (bz-signup) plays its own order: the tour, then this paywall.
    try { if (sessionStorage.getItem("bz-signup")) return; } catch {}
    if (e === "lapsed") { try { if (sessionStorage.getItem("bz-entry-gate")) return; } catch {} }
    const t = setTimeout(() => {
      if (paywall.isOpen()) return;
      if (e === "lapsed") { try { sessionStorage.setItem("bz-entry-gate", "1"); } catch {} }
      paywall.open({ kind: "offer", gate: e });
    }, 500);
    return () => clearTimeout(t);
  }, [entry, land]); // eslint-disable-line react-hooks/exhaustive-deps
  // Trial started (or reports bought) from the entry paywall: then the Make Breezy yours checklist.
  useEffect(() => {
    if (entryWas.current === undefined) { entryWas.current = entryOf(billing.get()); return; }
    if (entryWas.current === "new" && entry !== "new") {
      try { sessionStorage.setItem(NUDGE_KEY, "1"); if (sessionStorage.getItem("bz-signup")) { entryWas.current = entry; return; } } catch {} // a sign-up: the radar alerts open the checklist
      const t = setTimeout(() => { const g = getStarted.get(); if (!g.tour && g.done.length < 4 && !paywall.isOpen()) getStarted.show(true); }, 900);
      entryWas.current = entry;
      return () => clearTimeout(t);
    }
    entryWas.current = entry;
  }, [entry]);
  // Earned: a new saved search, an owner contacted (comps and Max build: see openFlow / the comps save).
  const nSearches = sv.searches.length, prevSearches = useRef(nSearches);
  // The first search saved this session is celebrated (1 Dec review: "let's close our first deal together").
  const [firstSearch, setFirstSearch] = useState<SavedSearch | null>(null);
  // Recording mode (lib/reel.ts): the buyer-alert shot ends on new matches a few seconds after saving.
  const [reelMatch, setReelMatch] = useState<ReelMatch | null>(null);
  const reel = useReel();
  const resultsRef = useRef(results); resultsRef.current = results;
  const newMatchesSoon = (s: SavedSearch | undefined) => {
    if (!s) return;
    sv.setActive(s.id); // the results now belong to the saved search, so Save search steps aside
    setTimeout(() => {
      const items = resultsRef.current.slice(0, 3);
      if (!items.length) return;
      sv.updateSearch(s.id, { newN: items.length });
      setReelMatch({ buyer: s.clients[0] || REEL_BUYER.name, items });
    }, 3200);
  };
  useEffect(() => { if (nSearches > prevSearches.current) { getStarted.complete("buyer"); setBuyerFor(null); setAreaOnly(false); if (claimFirstSearch()) setFirstSearch(sv.searches[0]); if (isReel()) newMatchesSoon(sv.searches[0]); } prevSearches.current = nSearches; }, [nSearches]); // eslint-disable-line react-hooks/exhaustive-deps
  const nContacts = (ent.s.log || []).filter(u => u.f === "contacts").length, prevContacts = useRef(nContacts);
  useEffect(() => { if (nContacts > prevContacts.current) getStarted.complete("contact"); prevContacts.current = nContacts; }, [nContacts]);
  // The stage follows the app: a search closed without a pick goes back to Create; opening /
  // closing a property moves the underbuilt and contact guides on / back.
  useEffect(() => {
    if (searching || tour?.stage !== "search") return;
    const t = setTimeout(() => { const s = getStarted.get(), g = s.tour; if (g?.stage === "search") { if (s.done.includes(g.task)) getStarted.end(); else getStarted.step(g.task, "create"); } }, 120);
    return () => clearTimeout(t);
  }, [searching, tour?.stage]);
  useEffect(() => {
    if (sel) { getStarted.step("underbuilt", "maxbuild", ["pick"]); getStarted.step("contact", "contact", ["pick"]); getStarted.step("buyer", "homeview", ["home"]); }
    else { getStarted.step("underbuilt", "pick", ["maxbuild"]); getStarted.step("contact", "pick", ["contact"]); getStarted.step("buyer", "home", ["homeview"]); }
  }, [selKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Buyer criteria: once the All filters panel has been opened and closed, on to a home
  // (1 Dec review: open one of the results and look at it before saving the search).
  const fdWas = useRef(false);
  useEffect(() => {
    if (fs.fd) { fdWas.current = true; return; }
    if (fdWas.current) { fdWas.current = false; getStarted.step("buyer", sel ? "homeview" : "home", ["filters"]); }
  }, [fs.fd]);
  // Start a task from the wizard or the "Next step" toast.
  const startTask = (t: Task) => {
    getStarted.show(false); setSearching(false); setIntent(null); if (rp.open) rp.close();
    if (t === "contact") { if (compsOn) closeDetail(); getStarted.go("contact", sel && !compsOn ? "contact" : "pick"); return; }
    if (t === "comps" && sel && !compsOn) { getStarted.go("comps", "run"); return; }
    if (t !== "comps") closeDetail();
    getStarted.go(t, "create");
  };
  const TITLE: Record<Task, string> = { buyer: "Set up a buyer search", contact: "Contact an owner", comps: "Run your first comp", underbuilt: "Find underbuilt lots" };
  const ITEM: Partial<Record<Task, [string, string]>> = { buyer: ["Buyer search", "Buyer search"], comps: ["Comps", "Comps report"], underbuilt: ["Underbuilt", "Underbuilt search"] };
  // The task bar's Back: one guide step back, reopening what that step showed.
  const taskBack = () => {
    if (!tour) return;
    const { task, stage } = tour, go = (st: Stage) => getStarted.go(task, st, true);
    if (task === "buyer") {
      if (stage === "search") { setSearching(false); setIntent(null); go("wizard"); if (areaOnly) setSearchStart(true); else setBuyerWiz(true); }
      else if (stage === "filters") { if (fs.fd) fs.closePanel(); go("search"); setIntent("buyer"); setSearching(true); }
      else if (stage === "home" || stage === "homeview") { closeDetail(); go("filters"); }
      else if (stage === "save") { if (ss.open) ss.close(); closeDetail(); go("home"); }
    } else if (task === "underbuilt") {
      if (stage === "pick") { go("search"); setIntent("underbuilt"); setSearching(true); }
      else if (stage === "maxbuild") { closeDetail(); go("pick"); }
    } else if (task === "comps" && stage === "run") { closeDetail(); go("search"); setIntent("comps"); setSearching(true); }
  };
  // Cancel: the flow stops where it is, as Exit guide does.
  const taskCancel = () => { setSearching(false); setIntent(null); getStarted.end(); };
  const coachSteps: CoachStep[] | null = (() => {
    if (!tour) return null;
    const T = TITLE[tour.task];
    switch (tour.stage) {
      case "create": {
        const [k, label] = ITEM[tour.task]!;
        return [
          { sel: `[data-tour="create-${k}"]`, title: `Pick ${label}`, sub: ({ buyer: "For a buyer or just an area, then where and what to watch for.", comps: "You'll pick the property next, then Breezy finds its comps.", underbuilt: "You'll pick an area next, and see its lots with room to build." } as Record<string, string>)[tour.task] },
          { sel: `[data-tour="create"]`, title: "Start from Create", sub: "Every search and report you make in Breezy starts here." },
        ];
      }
      case "search": {
        // The search step (18 Nov review): the field first, then the suggestions once typed.
        const q = { area: ["Which area should we watch?", "Search a neighbourhood, city or ZIP.", "Pick the area", "Choose one; you can add more areas after."],
          buyer: [`Where ${buyerIs} ${buyerFirst} looking?`, `Search the neighbourhood, city or ZIP ${buyerFirst} ${bFirsts.length > 1 ? "want" : "wants"}.`, "Pick the area", "Choose one; you can add more areas after."],
          underbuilt: ["Where should we look?", "Search a neighbourhood, city or ZIP.", "Pick the area", "We'll show its lots with room to build."],
          comps: ["Enter the address", "Type the address of the home you want to price.", "Select the property", "Pick its address to open the property."] } as Record<string, string[]>;
        const [t1, s1, t2, s2] = (tour.task === "buyer" && areaOnly ? q.area : q[tour.task]) || q.buyer;
        return [{ sel: `[data-tour="search-results"]`, title: t2, sub: s2 }, { sel: `[data-tour="search-field"]`, title: t1, sub: s1 }];
      }
      case "filters": return [{ sel: `[data-tour="all-filters"]`, title: buyerFor ? `Add ${buyerPoss} criteria` : areaOnly ? "Narrow it down" : "Add your client's criteria", sub: buyerFor ? `Set ${buyerPoss} budget, beds and must-haves.` : areaOnly ? "Set a budget, beds and must-haves, or keep it broad." : "Set their budget, beds and must-haves.", next: "Next", onNext: () => getStarted.step("buyer", sel ? "homeview" : "home") }];
      // 1 Dec review: before saving, open one of the results and look at it.
      case "home": return [{ sel: `[data-tour-card]`, title: buyerFor ? `Open a home ${buyerFirst} might like` : "Open a home from the results", sub: "See its photos, details, estimate and owner before you save the search." }];
      case "homeview": return [{ sel: `[data-tour="detail-panel"]`, title: "Everything about this home", sub: buyerFor ? `Photos, specs, the quick estimate and who owns it. Scroll around, then save ${buyerPoss} search.` : "Photos, specs, the quick estimate and who owns it. Scroll around, then save the search.", next: "Next", onNext: () => getStarted.step("buyer", "save") }];
      case "save": return [{ sel: `[data-tour="save-search"]`, title: buyerFor ? `Save ${buyerPoss} search` : "Save this search", sub: buyerFor ? `Get alerted the moment new matches come up for ${buyerFirst}.` : "Get alerted the moment new matches come up." }];
      case "pick":
        if (tour.task === "underbuilt") return [{ sel: `[data-tour-card]`, title: "Pick a lot with room to build", sub: "The Underbuilt heat is on, and only lots with 40%+ build potential show. Open one." }];
        return [
          { sel: `[data-tour-card="exp"]`, title: T, sub: "Open this expired listing to see who owns it." },
          { sel: `[data-tour-card]`, title: T, sub: "Open this listing to see who owns it." },
        ];
      case "maxbuild": return [{ sel: `[data-tour="max-build"]`, title: "See its Max build", sub: "How much more the zoning lets you build on this lot.", next: "Done", onNext: () => getStarted.complete("underbuilt") }];
      case "run": return [
        { sel: `[data-tour="comps-go"]`, title: "Let AI pick the comps", sub: "Breezy finds and scores the closest matches. The guide ends once your comps are in." },
        { sel: `[data-tour="get-comps"]`, title: "Get comps", sub: "Price this home against recent sales nearby. Breezy checks its details with you, then finds the comps." },
      ];
      case "contact": return [{ sel: `[data-tour="contact-owner"]`, title: "Contact the owner", sub: "Reveal their phone, email and mailing address, before other agents call. Uses 1 contact." }];
      default: return null;
    }
  })();
  const coachPaused = buyerWiz || searchStart || (searching && tour?.stage !== "search") || !!fs.fd || !!fs.dd || !!ss.open || !!flow || savedOpen || rp.open || !!sh.open || exportOn || gs.open || !!areaComps;

  // Developer menu: preview each UX state on demand (snackbars, search errors / empty, no estimate).
  const devActions: DevAction[] = [
    { group: "Onboarding & activation", label: "Reset prototype (first visit)", icon: "ph-arrow-clockwise", run: resetPrototype },
    { group: "Onboarding & activation", label: REWARDS ? "Rewards: hide (earn owner contacts)" : "Rewards: show (earn owner contacts)", icon: "ph-address-book", run: () => { try { if (REWARDS) sessionStorage.removeItem(REWARDS_KEY); else sessionStorage.setItem(REWARDS_KEY, "1"); } catch {} location.reload(); } },
    { group: "Onboarding & activation", label: "Make Breezy yours: reset", icon: "ph-sparkle", run: () => { getStarted.reset(); getStarted.show(); } },
    { group: "Onboarding & activation", label: "Restart onboarding", icon: "ph-arrow-counter-clockwise", run: () => { restartOnboarding(); getStarted.reset(); try { sessionStorage.removeItem(NUDGE_KEY); } catch {} router.push("/onboarding"); } },
    { group: "Snackbars", label: "Snackbar: neutral", icon: "ph-info", run: () => showToast("No property found", "neutral") },
    { group: "Snackbars", label: "Snackbar: positive", icon: "ph-check-circle", run: () => showToast("Search saved", "positive") },
    { group: "Snackbars", label: "Snackbar: negative", icon: "ph-warning-circle", run: () => showToast("Couldn't save search. Try again.", "negative") },
    { group: "Search states", label: "Search: failed to load", icon: "ph-plugs", run: () => { closeDetail(); previewSearchState("failed"); } },
    { group: "Search states", label: "Search: timed out", icon: "ph-timer", run: () => { closeDetail(); previewSearchState("timeout"); } },
    { group: "Search states", label: "Clear recent searches", icon: "ph-clock-counter-clockwise", run: () => { closeDetail(); previewSearchState("empty"); } },
    { group: "Saved data", label: "Saved: nothing saved", icon: "ph-tray", run: () => { closeDetail(); setSearching(false); setView("home"); setSavedPreview("empty"); } },
    { group: "Saved data", label: "Saved: failed to load", icon: "ph-cloud-x", run: () => { closeDetail(); setSearching(false); setView("home"); setSavedPreview("error"); } },
    { group: "Saved data", label: "Saved: back to normal", icon: "ph-arrow-counter-clockwise", run: () => setSavedPreview(null) },
    { group: "Saved data", label: "Save search: Sold within 3 months", icon: "ph-info", run: () => { closeDetail(); fs.setF({ ...fs.f, st: { "Recently sold": true }, tg: { "Recently sold": "3 months" } }); setView("results"); ss.openNew(); } },
    { group: "Reports", label: "Reports: with history", icon: "ph-files", run: () => { rp.setDemo(true); rp.show(); } },
    // Mobile → web handoff (2 Dec): each iPhone journey from its start, on the log in screen with the simulated phone.
    ...JOURNEYS.map(j => ({ group: "Log in (QR)", label: `iPhone → web: ${j.proposal ? "Max build (proposal)" : `J${j.n} ${j.label}`}`, icon: "ph-device-mobile", run: () => location.assign(`/login?from=${j.id}&phone=1`) })),
    { group: "Log in (QR)", label: "Continue from your iPhone: show the card again", icon: "ph-arrow-counter-clockwise", run: () => { phoneContinue.reset(); setContOff(false); closeDetail(); setSearching(false); setView("home"); } },
    { group: "Reports", label: "Reports: nothing saved", icon: "ph-tray", run: () => { rp.setDemo(false); rp.clearMine(); rp.show(); } },
    { group: "Property", label: "Property with no estimate", icon: "ph-lightning-slash", run: () => {
      setSearching(false);
      const l = listings.find(x => x.noQe);
      if (l) return openListing(l.id);
      // None in this area: open the first listing on its own, flagged as having no estimate.
      if (listings[0]) { alerts.close(); setParcel(null); setSelId(null); setSoloL({ ...listings[0], noQe: true }); }
    } },
  ];
  const [aiPage, setAiPage] = useState<null | "notes" | "assistant">(null);
  const navPick = (k: string) => {
    setFromReports(false);
    // Make Breezy yours: a Create item not yet earned runs its guided version.
    const gt = taskOf(k);
    if (gt) { if (!gs.isDone(gt) && !(gt === "comps" && !ent.planOn)) getStarted.go(gt, gt === "buyer" ? "wizard" : "search"); else getStarted.end(); }
    if (k === "Map") { closeDetail(); setView("home"); setSearching(false); if (rp.open) rp.close(); }
    // New buyer search: the buyer first in a modal, then the guide on the map (pickBuyer).
    if (k === "Buyer search") { if (rp.open) rp.close(); sv.setActive(null); closeDetail(); setSearching(false); setBuyerFor(null); setAreaOnly(false); getStarted.go("buyer", "wizard", true); setSearchStart(true); }
    // Reports (30 Nov): a place in the nav; its page covers the map, which stays as it was underneath.
    if (k === "Reports") { fs.closePanel(); fs.setDd(null); setSearching(false); rp.show(); }
    // Nimbus: Settings opens Plan & usage; Inman News is included with the plan; the AI
    // places and Run comps need an active trial / plan.
    if (k === "Settings") paywall.open({ kind: "plan" });
    if (k === "Inman News") paywall.open({ kind: "news" });
    // AI Notes / Assistant (21 Dec): their pages open for everyone; without a plan, past notes
    // and chats stay readable and writing anything new opens the Agents Pro paywall (AiPages.tsx).
    if (k === "AI Notes" || k === "Assistant") { if (rp.open) rp.close(); fs.closePanel(); fs.setDd(null); setSearching(false); setAiPage(k === "AI Notes" ? "notes" : "assistant"); }
    else if (k !== "Settings" && k !== "Inman News") setAiPage(null);
    // Run comps: pick a property, then comps open on it. Find underbuilt: pick an area,
    // then results with the Underbuilt heat. Both start in the search step, like buyer search.
    if (k === "Comps") {
      if (!ent.planOn) paywall.open({ kind: "offer", feature: "comps" });
      else { if (rp.open) rp.close(); sv.setActive(null); closeDetail(); setIntent("comps"); setSearching(true); }
    }
    if (k === "Underbuilt") { if (rp.open) rp.close(); sv.setActive(null); closeDetail(); setIntent("underbuilt"); setSearching(true); }
  };

  // ---- the Journeys panel (components/JourneyPanel): jump to any Home screen of a journey ----
  const journeyGo = (k: string) => {
    const feed = forYou.length ? forYou : listings, nth = (i: number) => feed[i % Math.max(1, feed.length)];
    const reset = () => { setHomeTour(false); setRadarAsk(null); setRadarPrompt(false); paywall.close(); getStarted.end(); getStarted.show(false); setSearchStart(false); setBuyerWiz(false); if (rp.open) rp.close(); closeDetail(); setView("home"); setSearching(false); };
    const signup = (st: string | null) => { try { if (st) sessionStorage.setItem("bz-signup", st); else sessionStorage.removeItem("bz-signup"); } catch {} };
    const onPlan = () => { if (!ent.planOn) billing.preset("trial"); };
    const open = (l: Listing | undefined, then?: (l: Listing) => void) => { if (!l) return; openListing(l.id); if (then) setTimeout(() => then(l), 1100); };
    const clickContact = () => document.querySelector<HTMLElement>('[data-tour="contact-owner"]')?.click();
    reset();
    // A jump sets the plan itself: not a trial started from the entry paywall, so no checklist.
    entryWas.current = undefined;
    const A = PRICING.allowance;
    switch (k) {
      // Onboarding, new user: what happens on Home after the sign-up
      case "tour": case "tour-heat": {
        const trial = readJourney().plan === "trial";
        billing.set(trial ? { status: "trial", segment: "new2", trialDay: 1 } : { status: "none", segment: "new2", trialDay: 0 });
        try { if (trial) sessionStorage.setItem("bz-signup-trial", "1"); else sessionStorage.removeItem("bz-signup-trial"); } catch {}
        signup("tour"); setTourAt(k === "tour" ? 0 : 3); setTimeout(() => setHomeTour(true), 300); break;
      }
      case "paywall": billing.set({ status: "none", segment: "new2", trialDay: 0 }); signup("paywall"); signupPaywall(300); break;
      case "alerts": billing.set({ status: "trial", segment: "new2", trialDay: 1 }); signup("alerts"); setRadarAsk(signupInfo()); break;
      case "checklist": signup(null); getStarted.show(true); break;
      // Onboarding, returning user
      case "welcome-back":
        signup(null);
        if (readJourney().plan === "locked") { billing.preset("expired"); lapsedPaywall(400); }
        else { billing.preset("trial"); showToast(`Welcome back, ${user.name.split(" ")[0]}`, "positive"); let set = false; try { set = !!sessionStorage.getItem("bz-radar-set"); } catch {} if (!set) setTimeout(() => setRadarPrompt(true), 1400); }
        break;
      case "radar-prompt": signup(null); setRadarPrompt(true); break;
      case "free-browse": billing.preset("expired"); showToast("Free browsing · Search, the map and your saved work stay open. Reports, owner contacts and AI need Agents Pro.", "neutral"); break;
      // Create new
      case "home": break;
      case "create": setTimeout(() => window.dispatchEvent(new Event("bz-create-open")), 200); break;
      case "create-start": navPick("Buyer search"); break;
      case "create-buyer": navPick("Buyer search"); setTimeout(() => { setSearchStart(false); setBuyerWiz(true); }, 50); break;
      case "create-area": startArea(); break;
      case "create-ub": navPick("Underbuilt"); break;
      case "create-comps": onPlan(); setTimeout(() => navPick("Comps"), 50); break;
      // Owner details (one home each, so an owner unlocked on one screen doesn't carry over)
      case "prop": onPlan(); open(nth(0)); break;
      case "contact": billing.preset("trial"); open(nth(1), clickContact); break;
      case "contact-last": billing.preset("trial"); billing.set({ used: { ...billing.get().used, contacts: A.contacts - 1 } }); open(nth(2), clickContact); break;
      case "contact-out": billing.preset("trial"); billing.set({ used: { ...billing.get().used, contacts: A.contacts }, credits: { maxBuild: 0, roi: 0, contacts: 0 } }); open(nth(3), clickContact); break;
      // Unlock reports
      case "rep-ub": billing.preset("trial"); open(nth(4), l => openReport(l, "ub")); break;
      case "rep-roi": billing.preset("trial"); open(nth(5), l => openReport(l, "roi")); break;
      case "rep-last": billing.preset("trial"); billing.set({ used: { ...billing.get().used, maxBuild: A.reports - 1, roi: 0 } }); open(nth(6), l => openReport(l, "roi")); break;
      case "rep-out": billing.preset("trial"); billing.set({ used: { ...billing.get().used, maxBuild: A.reports, roi: 0 }, credits: { maxBuild: 0, roi: 0, contacts: 0 } }); open(nth(7), l => openReport(l, "roi")); break;
      // Inactive subscription (trial or plan ended) holding reports bought one at a time.
      case "rep-in-3": billing.preset("expired"); billing.set({ credits: { maxBuild: 3, roi: 0, contacts: 0 }, paygo: true }); open(nth(8), l => openReport(l, "ub")); break;
      case "rep-in-last": billing.preset("expired"); billing.set({ credits: { maxBuild: 1, roi: 0, contacts: 0 }, paygo: true }); open(nth(9), l => openReport(l, "roi")); break;
      case "rep-in-out": billing.preset("expired"); billing.set({ credits: { maxBuild: 0, roi: 0, contacts: 0 } }); open(nth(10), l => openReport(l, "ub")); break;
      case "reports": navPick("Reports"); break;
      // Saved ROI reports: adjusted but not saved, several versions in Reports, one opened from there.
      case "roi-edit": billing.preset("trial"); open(nth(11), l => { const s = dealKey(l, "live"); saveV2Scenario("live"); saveDeal(s, { ownership: "own", construction: "cash" }); setActiveVersion(s, null); billing.own(reportKey(l)); openFlow(l, "roi"); }); break;
      case "roi-list": navPick("Reports"); break;
      case "roi-saved": { onPlan(); const r = rp.all.find(x => x.kind === "roi" && versionsOf(x.l).length > 1) ?? rp.all.find(x => x.kind === "roi"); if (r) openSavedReport(r); break; }
      // Get started checklist
      case "gs-buyer": case "gs-contact": case "gs-comps": case "gs-underbuilt": onPlan(); startTask(k.slice(3) as Task); break;
    }
  };
  const journeyRef = useRef(journeyGo); journeyRef.current = journeyGo;
  useEffect(() => {
    let welcome = false; try { welcome = !!sessionStorage.getItem("bz-welcome-back"); sessionStorage.removeItem("bz-welcome-back"); } catch {}
    const k = takeJourneyParam() || (welcome ? "welcome-back" : null);
    // after the checklist nudge (~1.1 s), so the jump's reset closes it
    const t = k ? setTimeout(() => { journeyAt(`home:${k}`); journeyRef.current(k); }, 1300) : undefined;
    const on = (e: Event) => journeyRef.current((e as CustomEvent).detail as string);
    window.addEventListener("bz-journey", on);
    return () => { clearTimeout(t); window.removeEventListener("bz-journey", on); };
  }, []);
  return (
    <>
      <SideNav expanded={navX} onToggle={() => setNavX(v => !v)} userName={user.name.split(" ")[0]}
        dev={devActions}
        active={aiPage === "notes" ? "AI Notes" : aiPage === "assistant" ? "Assistant" : (rp.open && !rp.out) || (fromReports && (!!flow || !!areaComps)) ? "Reports" : "Map"} onPick={navPick} />
      {aiPage === "notes" && <NotesPage left={navW} />}
      {aiPage === "assistant" && <AssistantPage left={navW} name={user.name.split(" ")[0]} />}
      {rp.open && <ReportsPage rp={rp} left={navW} onOpen={openSavedReport} onClose={rp.close}
        onShowOnMap={l => { rp.close(); openSavedProp(l); }} onShare={l => shareOne(l)} onNew={k => navPick(k)} />}
      <BillingHost onToast={showToast} />
      {searchStart && <SearchStart onBuyer={() => { setSearchStart(false); setBuyerWiz(true); }} onArea={startArea} onClose={() => { setSearchStart(false); closeBuyerWiz(); }} />}
      {buyerWiz && <BuyerWizard contactOnly onClose={closeBuyerWiz} onBuyer={pickBuyer} onDone={finishBuyer} onBack={() => { setBuyerWiz(false); setSearchStart(true); }} />}
      <div data-maparea="" style={{ position: "fixed", top: 0, right: 0, bottom: 0, left: navW, pointerEvents: "none", zIndex: 30, transition: "left .45s cubic-bezier(.2,.8,.2,1),transform .7s cubic-bezier(.2,.8,.2,1)" }}>
        <div style={{ position: "absolute", left: GAP, top: GAP, bottom: GAP, width: COL, display: "flex", flexDirection: "column", gap: GAP, pointerEvents: "none", transformOrigin: "0 50%",
          transition: "opacity .45s ease,transform .55s cubic-bezier(.2,.8,.2,1),visibility 0s linear " + (leftShift ? ".55s" : "0s"),
          ...(leftShift ? { opacity: 0, transform: "translateX(-28px) scale(.97)", visibility: "hidden" as const } : {}) }}>
          <div style={{ pointerEvents: "auto" }}>
            {/* Entering the search step (`onSearchFocus`) closes dropdowns and the detail panel, as the canvas step change does. */}
            <SearchBar value={sel ? `${sel.addr}${sel.city ? ", " + sel.city : ""}` : addrHit ? addrHit.q : areaSq(fieldAreas.map(a => a.label))} near={place.center}
              areas={fieldAreas} searching={searching} lead={buyerFaces} prompt={intent === "buyer" && buyerFor ? (bFirsts.length > 1 ? "Where are they looking?" : `Where is ${buyerFirst} looking?`) : intent === "buyer" && areaOnly ? INTENT_PROMPT.area : intent ? INTENT_PROMPT[intent] : undefined}
              onSearching={on => { setSearching(on); if (!on) setTimeout(() => setIntent(null), 0); if (on) { fs.setDd(null); setSortOpen(false); closeDetail(); } }}
              onCommit={commitAreas} onPickAddress={pickAddress} onClearAll={() => { clearDrawn(); clearSearch(); }}
              onClear={() => { if (addrHit) { setAddrHit(null); closeDetail(); return; } if (detailOpen) closeDetail(); else { clearDrawn(); setView("home"); setUnsup(null); } }}
              active={detailOpen ? null : active} onManage={() => openSheet(active)} onClearActive={clearActive} />
          </div>
          {searching ? null : addrHit
            ? <AddressResult l={addrHit.l} query={addrHit.q} onOpen={() => openSavedProp(addrHit.l)}
                onHover={on => { const x = listings.find(y => propKey(y) === propKey(addrHit.l)); setHoverId(on && x ? x.id : null); }} />
            : view === "home"
            ? <HomeCard name={user.name} area={place.label} forYou={forYou} seen={seen} onOpen={openListing} onHover={setHoverId} toast={showToast}
                onOpenSearch={openSearch} onOpenProp={openSavedProp} onStart={() => (document.querySelector("input") as HTMLInputElement | null)?.focus()}
                picked={picked} onSharePicked={() => sh.sharePicked()} onTab={setHomeTab} onSignals={setFySignals} cols={cols} maxCols={maxCols} onCols={pickCols}
                onOpenSaved={() => { setSavedOut(false); setSavedOpen(true); }}
                savedState={savedPreview} onSavedRetry={() => setTimeout(() => setSavedPreview(null), 900)} top={contCard} />
            : (
              // The results column steps back (scale + dim) while a sheet sits on top of it.
              <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", transformOrigin: "50% 0", transition: "transform .42s cubic-bezier(.2,.8,.2,1),filter .42s ease", transform: depth > 1 ? "scale(.88)" : depth ? "scale(.94)" : "none", filter: depth > 1 ? "brightness(.93)" : depth ? "brightness(.955)" : "none" }}>
                {/* `resultsTitle` / `resultsMeta` for an active saved search */}
                <ResultsPanel title={active ? (active.newN ? "New matches" : active.name) : "Results"}
                  meta={active && active.newN ? `${active.newN} since you last visited` : unsupOn ? "" : `${shown.length} ${shown.length === 1 ? "home" : "homes"} · ${active ? active.params[3] || place.label : areaMeta}`}
                  listings={unsupOn ? [] : results} seen={seen} onOpen={openListing} onHover={setHoverId}
                  unsupported={unsupOn ? unsup!.label.split(",")[0] : null} onTryArea={() => setSearching(true)}
                  sortOpen={sortOpen} onSortToggle={() => { setSortOpen(o => !o); fs.setDd(null); }}
                  onShowNearest={() => { fs.reset(); showToast("Showing nearest properties"); }} onResetFilters={fs.reset}
                  active={!!active} onManage={() => openSheet(active)} onFooterSearch={() => openSheet(active)}
                  picked={picked} onOpenSaved={() => { setSortOpen(false); setSavedOut(false); setSavedOpen(true); }} onSharePicked={() => sh.sharePicked()}
                  cols={cols} maxCols={maxCols} onCols={pickCols}
                  onCreateComps={soldOn && soldResults.length > 0 && !unsupOn ? createComps : undefined} />
              </div>
            )}
          {/* Saved properties sheet: from Results, and from Home's "+" footer (review feedback). */}
          {savedOpen && picked.length > 0 && (
            <SavedSheet picked={picked} out={savedOut} onBack={closeSaved} onOpen={p => openSavedProp(p.l)}
              onRemove={p => sv.toggleProp(p.l)} onClear={() => { sv.clearPicked(); setSavedOpen(false); }} onShare={() => sh.sharePicked()} />
          )}
          {view === "results" && ss.layers}
          {layerOn && <div onClick={layerBack} title="Back to results" style={{ position: "absolute", left: 0, right: 0, top: 64, bottom: 0, zIndex: 3, pointerEvents: "auto", cursor: "pointer" }} />}
        </div>
        {detailOpen && (
          // The detail column steps back while the Alerts sheet sits on top of it (`dtT` / `dtF`).
          <div style={{ position: "absolute", left: DETAIL_X, top: DETAIL_TOP, bottom: GAP, zIndex: 4, transformOrigin: "50% 0", transition: "left .6s cubic-bezier(.2,.8,.2,1),top .6s cubic-bezier(.2,.8,.2,1),transform .42s cubic-bezier(.2,.8,.2,1),filter .42s ease", transform: alerts.on ? "scale(.94)" : "none", filter: alerts.on ? "brightness(.955)" : "none" }}>
            {setup ? (
              <div style={{ height: "100%", width: MINI_W, display: "flex", flexDirection: "column", gap: GAP }}>
                <SubjectMini l={sel!} cs={cm} setup onClose={closeDetail} />
                <AllFiltersPanel fs={fs} embedded title="Comps filters" listings={listings} count={compCount} cta={n => n === 0 ? "No comps match" : `Find ${n} comp${n === 1 ? "" : "s"}`}
                  onApply={() => cm.find()} />
              </div>
            ) : subjMini ? <SubjectMini l={sel!} cs={rptShift ? null : cm} onExpand={() => setSubjMin(false)} onClose={closeDetail} /> :
            <DetailPanel key={sel!.id + (parcel ? parcel.key : "")} l={sel!} onClose={closeDetail} onGetComps={openCompsMode} comps={compsOn && cm.key ? cm : null} onFlow={k => openReport(sel!, k)} onCollapse={compsShift || rptShift ? () => setSubjMin(true) : undefined}
              alertN={alerts.count(sel)} onBell={() => ent.planOn ? alerts.open(sel!) : paywall.open({ kind: "offer", feature: "alerts" })} onShare={() => shareOne(sel!)} onToast={showToast} />}
          </div>
        )}
        {detailOpen && alerts.panel(DETAIL_X)}
        {compsOn && sel && cm.key && !cm.setup && (
          <div data-handoff="comps" style={{ position: "absolute", right: GAP, top: GAP, bottom: GAP, zIndex: 4 }}>
            {!compsOut && <SideGrip width={SIDE_W} min={360} max={sideMax} onDrag={w => setSideUser(w)} onDone={w => { saveSideW(w); setReframe(n => n + 1); }} onReset={() => { saveSideW(null); setReframe(n => n + 1); }} />}
            <CompsSide cs={cm} width={SIDE_W} cols={sideCols} out={compsOut} onClose={closeComps} onEstimate={() => ent.planOn ? setExportOn(true) : paywall.open({ kind: "offer", feature: "comps" })}
              locked={!ent.planOn} onToast={showToast} filtered={fCount} onClearFilters={fs.reset} onAddSold={() => fs.setF({ st: { "Recently sold": true }, tg: {} })} />
          </div>
        )}
        {compsAsk === "review" && sel && <CompsReview l={sel} initial={subjectSpecs(sel)} onClose={() => setCompsAsk(null)} onConfirm={v => { setSubjectSpecs(sel, v); setCompsAsk("choice"); }} />}
        {compsAsk === "choice" && sel && <CompsChoice addr={sel.addr} onAi={() => startComps(false)} onManual={() => startComps(true)} onCancel={() => setCompsAsk(null)} />}
        {setup && sel && (
          // Where the comps come from: Radius / Custom, at the bottom of the open map, only
          // while setting up (17 Nov review: not once the comps are showing).
          <div style={{ position: "absolute", left: SUBJ_RIGHT + 64, right: 0, bottom: GAP + 8, zIndex: 3, display: "flex", justifyContent: "center", padding: "0 12px", pointerEvents: "none" }}>
            <AreaToggle cs={cm} />
          </div>
        )}
        {pillOn && (
          // "Search this area | Draw area": one pill, two options, centred over the visible map,
          // just under the filter bar. While drawing it becomes the hint with Cancel.
          <div style={{ position: "absolute", left: detailOpen ? GAP + COL + GAP + 420 + GAP : GAP + COL + GAP, right: 0, top: BAR_BOTTOM, zIndex: 59, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
            {drawing ? (
              <div key="draw" style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 4px 0 16px", borderRadius: 9999, background: "rgb(18,18,18)", color: "rgb(253,252,252)", boxShadow: "0 6px 18px rgba(30,18,12,.22)", font: "400 14px/20px var(--font-sans)", whiteSpace: "nowrap", pointerEvents: "auto", animation: "panelDrop .24s cubic-bezier(.2,.8,.2,1) both" }}>
                <i className="ph-bold ph-scribble" style={{ fontSize: 16 }} />Press and drag round the area you want to search
                <button onClick={() => setDrawing(false)} style={{ height: 32, padding: "0 14px", border: "none", borderRadius: 9999, background: "rgba(253,252,252,.14)", color: "rgb(253,252,252)", font: "700 13px/18px var(--font-sans)", cursor: "pointer" }}>Cancel</button>
              </div>
            ) : (
              <div key="pill" style={{ display: "flex", alignItems: "center", height: 40, borderRadius: 9999, background: "rgb(253,252,252)", boxShadow: "0 0 0 .5px rgba(30,18,12,.06),0 1px 2px rgba(30,18,12,.10),0 6px 18px rgba(30,18,12,.18)", pointerEvents: "auto", animation: "panelDrop .24s cubic-bezier(.2,.8,.2,1) both", overflow: "hidden" }}>
                {/* Search this area | Draw area; with a drawn area: (Search this area |) Redraw. */}
                {[
                  areaPill && { k: "search", icon: "ph-magnifying-glass", label: "Search this area", on: searchThisArea },
                  drawnOn
                    ? { k: "redraw", icon: "ph-arrow-counter-clockwise", label: "Redraw", title: "Draw the area again", on: () => { setDrawing(true); closeDetail(); } }
                    : { k: "draw", icon: "ph-polygon", label: "Draw area", title: "Draw your own area on the map", on: () => { setDrawing(true); closeDetail(); } },
                ].filter(Boolean).map((b, n) => {
                  const o = b as { k: string; icon: string; label: string; title?: string; on: () => void };
                  return (
                    <Fragment key={o.k}>
                      {n > 0 && <span style={{ width: 1, height: 20, background: "rgba(18,18,18,.12)" }} />}
                      <button onClick={o.on} className="fb-pill" title={o.title} style={SEG_BTN}><i className={"ph-bold " + o.icon} style={{ fontSize: 16 }} />{o.label}</button>
                    </Fragment>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {/* In comps mode the bar slides left with the detail panel and sits above it, led by the comps radius. */}
        <FilterBar fs={fs} left={compsShift ? GAP : detailOpen ? GAP + COL + GAP + 420 + GAP : GAP + COL + 20} right={compsShift ? SIDE_W + GAP * 2 : 10} hidden={setup || rptShift}
          lead={compsShift && cm.key ? <RadiusChip miles={cm.radius} custom={cm.custom} onChange={r => { if (cm.custom) cm.setCustom(false); cm.setRadius(r); }} /> : undefined} />
        <FilterDropdown fs={fs} listings={listings} count={compsShift ? compCount : undefined} noun={compsShift ? ["comp", "comps"] : undefined} />
        {!setup && <AllFiltersPanel fs={fs} top={compsShift ? DETAIL_TOP : view === "results" ? 88 : 76} listings={listings} count={compsShift ? compCount : undefined} noun={compsShift ? "comps" : undefined}
          onApply={() => { if (view === "home" && !compsShift) { closeDetail(); setView("results"); } }} />}
        {sortOpen && view === "results" && <SortMenu value={sortBy} onPick={k => { setSortBy(k); setSortOpen(false); }} onClose={() => setSortOpen(false)} left={GAP + COL - 49} top={72} />}
        <div style={{ pointerEvents: "auto" }}><MapControls right={20} left={compsShift ? (subjMini && !setup ? GAP : SUBJ_RIGHT + 8) : rptShift ? SUBJ_RIGHT + 8 : undefined} onLocate={() => fit(GAP + COL + GAP)} onPanel={setCtlPanel} /></div>
        {/* Promotions (4 Dec): a dismissable card left of the controls (84 px wide + the canvas's 16 px gap), on the plain map only. */}
        {!detailOpen && !compsShift && !rptShift && !ctlPanel && !rp.open && <PromoCard right={20 + 84 + 16} />}
        {offline && (
          <span style={{ position: "absolute", right: 120, bottom: 22, height: 28, padding: "0 12px", borderRadius: 9999, background: "rgba(253,252,252,.92)", font: "400 12px/28px var(--font-sans)", color: "var(--fg-2)", pointerEvents: "auto" }} title="Add NEXT_PUBLIC_MAPBOX_TOKEN to load live Mapbox tiles">
            Offline demo map
          </span>
        )}
        {!onboarded && !reel && (
          <button onClick={() => router.push("/onboarding")} className="btn-soft" style={{ position: "absolute", right: 20, top: 72, height: 36, fontSize: 13, background: "var(--paper)", pointerEvents: "auto", boxShadow: "0 4px 12px rgba(40,26,20,.1)" }}>
            <i className="ph-bold ph-play" />Replay onboarding
          </button>
        )}
      </div>

      {compsOn && cm.key && <CompPins cs={cm} />}
      {compsShift && sel && cm.key && <CompRadius at={[sel.lng, sel.lat]} miles={cm.radius} handle onChange={cm.setRadius} custom={cm.custom} area={cm.area} />}
      {setup && <AreaDraw cs={cm} />}
      {drawing && pillOn && <DrawLayer onDone={searchDrawn} onCancel={() => setDrawing(false)} />}
      {exportOn && sel && cm.key && <CompsExport cs={cm} l={sel} navW={navW} user={user.name} onClose={() => setExportOn(false)} onToast={(t, tone) => showToast(t, tone)}
        onSaved={() => { if (!rp.has(sel)) rp.save(sel); }} />}
      <PricePins signal={signalIds} listings={compsOn ? [] : pinListings} off={compsOn ? [] : offListings} selId={selId} hoverId={hoverId} seen={seen} onPick={openListing}
        onHover={id => { clearTimeout(keepT.current); if (id == null) keepT.current = setTimeout(() => setHoverId(null), 160); else setHoverId(id); }} />
      {hover && hoverId !== selId && !compsOn && (
        <HoverCard l={hover} onKeep={() => clearTimeout(keepT.current)} onLeave={() => { keepT.current = setTimeout(() => setHoverId(null), 160); }} onOpen={() => openListing(hover.id)} />
      )}
      <ParcelLift suppressCard={hoverId != null} selected={parcel} onOpen={p => {
        alerts.close(); setSearching(false); setSelId(null); setSoloL(null); setParcel(p);
        // Centre the clicked parcel in the visible map, between the left column and the detail panel.
        frameSel(p.listing, p.ring, [p.cx, p.cy]);
      }} />
      {flow && <ReportFlow key={flow.l.id + flow.l.addr} l={flow.l} kind={flow.kind} navW={navW} cached={compsCached} back={fromReports ? "Back to reports" : undefined}
        dock={rptDock ? { left: RPT_LEFT, top: GAP, min: rptMin, onMin: setRptMin, leaving: rptLeaving, onKind: k => setFlow(f => f && f.kind !== k ? { ...f, kind: k } : f) } : undefined}
        onClose={() => { const was = rptShift; setFlow(null); backToReports(); setRptMin(false); if (was) { if (!compsOn) setSubjMin(false); if (sel) setTimeout(() => frameSel(sel), 60); } }}
        saved={fromReports} onEditRoi={v => editRoi(flow.l, v)} onRoiSaved={() => rp.saveRun(flow.l, "roi")}
        onDone={k => { if (k === "ub" || k === "roi") { if (!rp.all.some(r => r.kind === k && r.l.addr === flow.l.addr)) rp.saveRun(flow.l, k); return; } if (k !== "comps") return; if (!rp.has(flow.l)) showToast("Report saved to Reports"); rp.save(flow.l); getStarted.complete("comps"); }} onShare={() => shareOne(flow.l)} onToast={showToast}
        onComps={sel && sel.id === flow.l.id ? openCompsMode : undefined} />}
      {areaComps && <AreaCompsPreview key={areaComps.title + areaComps.comps.length} {...areaComps} saved={rp.hasArea(areaComps)} back={fromReports ? "Back to reports" : undefined} onClose={() => { setAreaComps(null); backToReports(); }}
        onSave={() => { rp.saveArea(areaComps); showToast("Report saved to Reports"); }} />}
      {ss.modals}
      {sh.open && <ShareModal sh={sh} items={shareItems} toast={showToast} />}
      <Toast toast={toast} />
      {/* Create flows on the map: the steps with Back / Cancel (Agent-feedback, on main 23 Dec). Over the
          guide's dim so they stay usable; hidden while a sheet or the buyer modal covers the map. */}
      {!isReel() && tour && (!coachPaused || (searching && tour.stage === "search")) && (
        <TaskBar tour={tour} areaOnly={areaOnly} left={navW} onBack={taskBack} onCancel={taskCancel} />
      )}
      <Coach steps={coachSteps} task={tour?.task} paused={coachPaused} onExit={getStarted.end} />
      <Checklist left={navW + 12} onStart={startTask} />
      {tip && <HandoffTip tip={tip} onTour={tip.onTour} onClose={() => setTip(null)} />}
      {homeTour && view === "home" && !sel && <HomeTour key={tourAt} startAt={tourAt} items={forYou} onHover={setHoverId} onDone={homeTourDone} mapLeft={GAP + COL + GAP} />}
      {radarPrompt && <RadarPrompt area={place.name} onClose={() => setRadarPrompt(false)} onGo={() => { setRadarPrompt(false); router.push("/onboarding?j=builder-returning"); }} />}
      {radarAsk && <RadarAlerts email={user.email} area={radarAsk.area} n={radarAsk.n} onDone={radarDone} />}
      {welcome && <WelcomeWeb {...welcome} onContinue={() => { setWelcome(null); welcome.after?.(); }} onTour={() => { setWelcome(null); showAround(); }} />}
      <EarnedToast onNext={startTask} hold={!!firstSearch} />
      <ReelAlert m={reelMatch} onOpen={l => openListing(l.id)} onClose={() => setReelMatch(null)} />
      {firstSearch && <FirstSearchCelebration s={firstSearch} onClose={() => setFirstSearch(null)} />}
    </>
  );
}

/** The comps panel's resize grip, on its left edge: drag to widen / narrow the panel
 *  (17 Nov review), double-click for the default width. */
function SideGrip({ width, min, max, onDrag, onDone, onReset }: { width: number; min: number; max: number; onDrag: (w: number) => void; onDone: (w: number) => void; onReset: () => void }) {
  const drag = useRef<{ x: number; w: number } | null>(null);
  const [on, setOn] = useState(false);
  const at = (e: React.PointerEvent) => Math.max(min, Math.min(max, drag.current!.w + (drag.current!.x - e.clientX)));
  return (
    <div role="separator" aria-orientation="vertical" aria-label="Resize the comps panel" aria-valuenow={width} aria-valuemin={min} aria-valuemax={max} title="Drag to resize · double-click to reset"
      onPointerDown={e => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, w: width }; setOn(true); }}
      onPointerMove={e => { if (drag.current) onDrag(at(e)); }}
      onPointerUp={e => { if (!drag.current) return; const w = at(e); drag.current = null; setOn(false); onDone(w); }}
      onDoubleClick={onReset}
      className="cs-grip"
      style={{ position: "absolute", left: -10, top: 24, bottom: 24, width: 20, zIndex: 6, cursor: "ew-resize", pointerEvents: "auto", touchAction: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`.cs-grip>span{opacity:0;transition:opacity .16s}.cs-grip:hover>span,.cs-grip[data-on]>span{opacity:1}`}</style>
      <span style={{ width: 5, height: 56, borderRadius: 9999, background: on ? "rgb(18,18,18)" : "rgb(160,150,146)", boxShadow: "0 0 0 2px rgba(253,252,252,.9)", ...(on ? { opacity: 1 } : {}) }} />
    </div>
  );
}
