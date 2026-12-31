"use client";
// Web onboarding, adapted from the mobile control flow (18 Dec; Ann's prototype
// activation-ab.vercel.app/control; 16 Dec design sync, Jimsy: "follow the mobile thing, the
// builder first", use the web's room to show a bit more, hint at the scoring).
//
//   landing → market → scan → builder → ready → signup → name → /home
//
// /home then plays the freebie tour on the For you cards (18 Dec toolbar comments: the
// walkthrough happens on Home, before the paywall), then opens the paywall, which a new web
// sign-up can't dismiss (bz-signup = "tour" → "paywall"), and once the trial starts, the
// Market Radar email alerts.
// Web-specific: the browser's own location prompt (allowed = the demo location), Google / Apple / email
// sign-up, existing iPhone users log in with the QR (/login), Stripe on the paywall.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMapCtx, useMapTick } from "@/components/map/MapProvider";
import { useApp } from "@/components/AppState";
import { OppPins } from "@/components/onboarding/OppPins";
import { Where } from "@/components/onboarding/Scan";
import { Welcome, WelcomeWords, useWelcome } from "@/components/onboarding/Welcome";
import { useAskLocation } from "@/components/onboarding/useAskLocation";
import { PIN_ICONS, TILE_ICONS, preload } from "@/lib/preload";
import { SignalDot } from "@/components/PinPalette";
import { MapOverlay } from "@/components/map/Overlay";
import { ANCHOR_STYLE, useAnchors } from "@/components/map/anchors";
import { RadarPin, radarLabel } from "@/components/home/RadarPin";
import { GAZETTEER, isCovered } from "@/lib/places";
import { journeyAt, readJourney, takeJourneyParam } from "@/lib/protoJourneys";
import { Listing, OPP, OppType, areaListings, fullPrice, listingDetail, shortPrice } from "@/lib/fake";
import { loadUsLand, onUsLand } from "@/lib/usLand";
import { ledger, siteOf, upsideOf } from "@/lib/roi";
import { billing } from "@/lib/billing";
import { ringBBox, metersPerDegLat, metersPerDegLng } from "@/lib/geo";
import { isReel } from "@/lib/reel";
import { useReel } from "@/components/useReel";

const STEPS = ["landing", "market", "scan", "builder", "ready", "signup", "name"] as const;
type Step = (typeof STEPS)[number];
/** Wider than the old 420 px panel (16 Dec sync: "make the panel slightly wider, add some more information"). */
const PANEL = 480, PAD = 24;
/** Onboarding cameras stay at or under this zoom, so the base map draws no house numbers (16 Dec sync). */
const MAX_Z = 15.2;

/** The mobile Market Radar builder's ten signals, in its order and with its copy. The two
 *  thresholds follow the web's tags (High ROI from 45%, Underbuilt from 55%: lib/fake.ts). */
type SigK = OppType | "owner";
const ALL_SIGNALS: { k: SigK; lb: string; d: string }[] = [
  { k: "exp", lb: "Recently expired", d: "Listings that expired in the last 14 days without selling" },
  { k: "soon", lb: "Expiring soon", d: "Unsold listings that expire in the next 14 days" },
  { k: "wd", lb: "Recently withdrawn", d: "Listings taken off the market in the last 14 days" },
  { k: "bom", lb: "Back on market", d: "Pending sales that fell through and are active again" },
  { k: "stale", lb: "Stale listings", d: "Listings on the market for more than 160 days" },
  { k: "drop", lb: "Price drops", d: "Listings that dropped 10% or more in price in the last 14 days" },
  { k: "near", lb: "Nearby activity", d: "New listings, price changes, and sales near properties you track" },
  { k: "roi", lb: "High ROI", d: "What a property could return as a resale or a rental" },
  { k: "ub", lb: "High build potential", d: "Zoning insights reveal what could be built on a property" },
  { k: "owner", lb: "Owner contact details", d: "See who owns a property and how to reach them" },
];
// Recording mode (lib/reel.ts; Jenell's brief of 18 Dec): the reel shows eight of them, not
// Expiring soon or Nearby activity.
const SIGNALS = isReel() ? ALL_SIGNALS.filter(x => x.k !== "soon" && x.k !== "near") : ALL_SIGNALS;
const MIN_PICKS = 5;


const panelS = (w = PANEL): React.CSSProperties => ({ position: "fixed", left: PAD, top: PAD, bottom: PAD, width: w, maxWidth: `calc(100vw - ${PAD * 2}px)`, zIndex: 40, display: "flex", flexDirection: "column", gap: 20, padding: "84px 36px 32px", borderRadius: 32, background: "var(--paper)", boxShadow: "0 0 0 .5px rgba(13,12,12,.06),0 24px 60px rgba(30,18,12,.16)", overflowY: "auto", transition: "width .35s cubic-bezier(.2,.8,.2,1)" });
const titleS: React.CSSProperties = { font: "300 36px/1.14 var(--font-sans)", letterSpacing: "-.02em", textWrap: "balance" } as React.CSSProperties;
const bodyS: React.CSSProperties = { font: "400 16px/23px var(--font-sans)", color: "var(--fg-2)", textWrap: "pretty" } as React.CSSProperties;
const smallS: React.CSSProperties = { font: "400 13px/18px var(--font-sans)", color: "var(--fg-2)" };

/** The scan covers this far round the market picked, and lists at most this many homes per signal (28 Dec). */
const SCAN_MILES = 20, MAX_PER_SIGNAL = 8;

export default function Onboarding() {
  const router = useRouter();
  const { map, ready, setInset, setHeat, setAreaRings } = useMapCtx();
  const app = useApp();
  const reel = useReel(); // recording mode: no "Skip to app" demo shortcut in frame
  const [step, setStep] = useState<Step>("landing");
  const si = STEPS.indexOf(step);
  const go = (s: Step) => setStep(s);
  const back = () => setStep(STEPS[Math.max(0, si - (step === "scan" ? 2 : 1))]);
  const pw = step === "builder" ? 540 : PANEL;
  // ---- the journey selector (components/JourneyPanel): jump to any screen ----
  const [jk, setJk] = useState(0); // remounts the step so its starting state applies
  const [jv, setJv] = useState<{ building?: boolean; sent?: boolean }>({});
  /** The market picked is outside coverage (California + Dallas). */
  const [errPlace, setErrPlace] = useState<string | null>(null);
  /** The landing has turned to what Breezy sees (it does so by itself): the signal pins and the ROI heat. */
  const [seen, setSeen] = useState(false);
  // The location question: Allow goes straight on to the scan (31 Dec, Jimsy).
  const loc = useAskLocation(() => pickSL());
  // The illustrations and icons of the steps to come, so none pops in late (31 Dec, Jimsy).
  useEffect(() => { preload([...PIN_ICONS, ...TILE_ICONS, ...SIGNALS.map(x => `/radar/${x.k}.webp`), "/iso/radar-clear.webp"]); }, []);
  const jump = (k: string) => {
    setErrPlace(null); setJv({}); setJk(n => n + 1);
    loc.cancel();
    if (k === "landing") { setSeen(false); setStep("landing"); }
    // The location prompt's waiting state, on show: the browser isn't asked, so it stays put.
    else if (k === "market-ask") { loc.cancel("asking"); setStep("market"); }
    else if (k === "market-err") { setErrPlace("Austin, Texas"); setStep("market"); }
    else if (k === "building") { const all: Partial<Record<SigK, boolean>> = {}; SIGNALS.forEach(x => { all[x.k] = true; }); setAns(all); setJv({ building: true }); setStep("builder"); }
    else if (k === "code") { setJv({ sent: true }); setStep("signup"); }
    else if ((STEPS as readonly string[]).includes(k)) setStep(k as Step);
  };
  useEffect(() => {
    const k = takeJourneyParam(); if (k) jump(k);
    const on = (e: Event) => jump((e as CustomEvent).detail as string);
    window.addEventListener("bz-journey", on);
    return () => window.removeEventListener("bz-journey", on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const key = step === "market" && errPlace ? "market-err"
      : step === "market" && loc.state === "asking" ? "market-ask"
      : step === "builder" ? (jv.building ? "building" : "builder")
      : step === "signup" && jv.sent ? "code" : step;
    journeyAt(`onboarding:${key}`);
  }, [step, errPlace, jv, loc.state]);

  useEffect(() => { setInset({ left: 0, top: 0, radius: 0 }); }, [setInset]);
  // Recording mode: ?step=<radar | cards | …> starts a take on that step (/reel lists them).
  useEffect(() => {
    if (!isReel()) return;
    const q = new URLSearchParams(window.location.search).get("step") as Step | null;
    if (q && STEPS.includes(q)) setStep(q);
  }, []);

  // Opportunities = the first 24 listings, ordered by angle so the radar sweep reveals them clockwise.
  // More room between the pins (18 Dec toolbar comment, "for the sake of the prototype"): a
  // home is kept only if it's at least MIN_GAP m from the ones already kept, so labels don't pile up.
  const near = useMemo(() => {
    const c = app.place.center, kx = metersPerDegLng(c[1]), MIN_GAP = 400;
    const L: Listing[] = [];
    for (const l of app.listings) {
      if (L.length >= 24) break;
      if (L.every(o => Math.hypot((o.lng - l.lng) * kx, (o.lat - l.lat) * metersPerDegLat) >= MIN_GAP)) L.push(l);
    }
    return L.map(l => ({ l, a: (Math.atan2(l.lng - c[0], l.lat - c[1]) * 180) / Math.PI + 360 }))
      .sort((a, b) => (a.a % 360) - (b.a % 360)).map(x => x.l);
  }, [app.listings, app.place]);

  // From the scan on (28 Dec, Tao / William, BREEZY-8764): the market is SCAN_MILES round the place
  // picked, with at most MAX_PER_SIGNAL homes per signal, spread over the circle. So the
  // neighborhood's outline isn't drawn (most homes are outside it) and copy says "around".
  const scanning = step !== "landing" && step !== "market";
  const [land, setLand] = useState(false); // the coast, so no home lands in the sea
  useEffect(() => { loadUsLand().then(() => setLand(true)); }, []);
  const wide = useMemo(() => {
    const c = app.place.center, kx = metersPerDegLng(c[1]), R = SCAN_MILES * 1609.34, GAP = 2500;
    const dx = R / kx, dy = R / metersPerDegLat;
    const inside = (l: Listing) => onUsLand(l.lng, l.lat) && Math.hypot((l.lng - c[0]) * kx, (l.lat - c[1]) * metersPerDegLat) <= R;
    const pool = [...app.listings, ...areaListings([], [c[0] - dx, c[1] - dy, c[0] + dx, c[1] + dy], 420)].filter(inside);
    const L: Listing[] = [], per: Partial<Record<OppType, number>> = {}, ids = new Set<number>();
    for (const l of pool) {
      if ((per[l.opp] || 0) >= MAX_PER_SIGNAL || ids.has(l.id)) continue;
      if (L.some(o => Math.hypot((o.lng - l.lng) * kx, (o.lat - l.lat) * metersPerDegLat) < GAP)) continue;
      ids.add(l.id); per[l.opp] = (per[l.opp] || 0) + 1; L.push(l);
    }
    return L.map(l => ({ l, a: (Math.atan2((l.lng - c[0]) * kx, (l.lat - c[1]) * metersPerDegLat) * 180) / Math.PI + 360 }))
      .sort((a, b) => (a.a % 360) - (b.a % 360)).map(x => x.l);
  }, [app.listings, app.place, land]); // eslint-disable-line react-hooks/exhaustive-deps
  const opps = scanning ? wide : near;

  // ---- picks (the Market Radar builder) ----
  const [ans, setAns] = useState<Partial<Record<SigK, boolean>>>({});
  const added = SIGNALS.filter(s => ans[s.k]).length;
  const onTypes = (l: Listing) => added === 0 || !!ans[l.opp];

  // ---- camera per step ----
  const fitArea = (padLeft = PAD + pw + 40, duration = 1200) => {
    if (!map) return;
    const pts = opps.map(l => [l.lng, l.lat] as [number, number]);
    const bb = pts.length ? ringBBox([pts]) : app.rings && app.rings.length ? ringBBox(app.rings) : app.place.bbox;
    if (bb) map.fitBounds([[bb[0], bb[1]], [bb[2], bb[3]]], { padding: { left: padLeft, right: 90, top: 100, bottom: 70 }, duration, maxZoom: MAX_Z });
    else map.flyTo({ center: app.place.center, zoom: 13.4, duration });
  };
  useEffect(() => {
    if (!map || !ready) return;
    setAreaRings(null);
    fitArea(PAD + pw + 40, 900);
  }, [step, ready, opps, app.place.id, pw]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (map && ready) setHeat(step === "landing" && seen ? "roi" : "none"); }, [map, ready, step, seen]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- scan: the radar sweep reveals the pins, then the flow moves on by itself ----
  const [rN, setRN] = useState(0);
  useEffect(() => {
    if (step !== "scan") return;
    setRN(0);
    const ids = opps.map((_, i) => setTimeout(() => setRN(i + 1), 700 + (i / opps.length) * 3200));
    return () => ids.forEach(clearTimeout);
  }, [step, opps]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    opps.slice(0, step === "scan" ? rN : opps.length).forEach(l => { c[l.opp] = (c[l.opp] || 0) + 1; });
    return c;
  }, [opps, rN, step]);

  // ---- account ----
  const [via, setVia] = useState<"google" | "apple" | "email">("google");

  /** Into the app. A real sign-up meets the paywall on Home (new users can't skip it); the
   *  progress pill's "Skip to app" is a demo shortcut that leaves the plan as it is. */
  const finish = (skip = false) => {
    const picks: Partial<Record<OppType, boolean>> = {};
    SIGNALS.forEach(s => { if (s.k !== "owner" && ans[s.k]) picks[s.k] = true; });
    app.setPicks(skip ? {} : picks);
    app.finishOnboarding();
    if (!skip) {
      // The journey's plan (Journeys panel): Locked = no trial yet, the paywall can't be closed;
      // Free trial = already trialing, Home skips the paywall.
      const trial = readJourney().plan === "trial";
      billing.set(trial ? { status: "trial", segment: "new2", trialDay: 1 } : { status: "none", segment: "new2", trialDay: 0 });
      try { if (trial) sessionStorage.setItem("bz-signup-trial", "1"); else sessionStorage.removeItem("bz-signup-trial"); } catch {}
      try {
        sessionStorage.setItem("bz-signup", "tour");
        sessionStorage.setItem("bz-web-signup", "1");
        sessionStorage.setItem("bz-radar", JSON.stringify({ area: app.place.name, n: Math.max(1, added) }));
      } catch {}
    }
    router.push("/home");
  };

  const pickSL = async () => { const sl = GAZETTEER.find(p => p.id === "sl")!; await app.choosePlace(sl); go("scan"); };

  return (
    <>
      {/* Progress: a slim pill once the flow has started (the landing is the brand moment). */}
      {step !== "landing" && (
        <div style={{ position: "fixed", left: `calc(50% + ${(PAD + pw) / 2}px)`, top: 20, transform: "translateX(-50%)", zIndex: 45, display: "flex", alignItems: "center", gap: 10, height: 36, padding: reel ? "0 14px" : "0 6px 0 14px", borderRadius: 9999, background: "var(--paper)", boxShadow: "0 6px 18px rgba(30,18,12,.12)", transition: "left .35s" }}>
          <span style={{ display: "flex", gap: 3 }}>{STEPS.slice(1).map((_, k) => <span key={k} style={{ width: 14, height: 4, borderRadius: 9999, background: k < si - 1 ? "var(--ink)" : k === si - 1 ? "var(--clay)" : "rgba(18,18,18,.12)", transition: "background .3s" }} />)}</span>
          {!reel && <button onClick={() => finish(true)} className="btn-ghost" title="Demo shortcut: no paywall" style={{ height: 26, padding: "0 10px", font: "400 12px/16px var(--font-sans)", color: "var(--fg-2)" }}>Skip to app</button>}
        </div>
      )}

      {step === "landing" && <Landing key={jk} opps={opps} seen={seen} onSeen={() => setSeen(true)} onStart={() => { go("market"); if (!isReel()) loc.ask(); }} />}

      {step === "market" && (errPlace
        ? <MarketErr place={errPlace} onBack={() => setErrPlace(null)} onSilverLake={pickSL} />
        : <Where style={{ ...panelS(), justifyContent: "center", gap: 22 }} center title="Where's your market?" body="We'll scan for opportunities within a 20 mile radius." ask={{ state: loc.state, run: loc.ask }}
            onPick={async p => { loc.cancel(); if (!isCovered(p)) { setErrPlace(p.label); return; } await app.choosePlace(p); go("scan"); }} />
      )}

      {step === "scan" && <Scan opps={opps} n={rN} counts={counts} area={app.place.name} onNext={() => go("builder")} onBack={back} />}

      {step === "builder" && <Builder key={jk} startBuilding={jv.building} opps={opps} area={app.place.name} ans={ans} setAns={setAns} onDone={() => go("ready")} onBack={back} />}

      {step === "ready" && <>
        {/* For this step only, the pins turn into alert bells, as on mobile (18 Dec toolbar comment). */}
        <BellPins compact items={opps} on={onTypes} />
        {/* The mobile panel (18 Dec toolbar comment: match it): the photos on a sand card with the
            count, the title and line centred, Show me opportunities. */}
        <div style={{ ...panelS(), justifyContent: "center", alignItems: "stretch", textAlign: "center", gap: 18 }}>
          <BackBtn onClick={back} />
          <div style={{ position: "relative", height: 168, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 230, marginTop: 14 }}>
              <PhotoStack ls={opps.filter(onTypes).slice(0, 3)} />
              <span style={{ position: "absolute", left: "calc(50% + 34px)", top: -14, zIndex: 3, width: 34, height: 34, borderRadius: 9999, background: "rgb(214,53,41)", boxShadow: "0 0 0 6px rgba(214,53,41,.18)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: "700 16px/1 var(--font-sans)" }}>{opps.filter(onTypes).length}</span>
            </div>
          </div>
          <span style={{ ...titleS, fontSize: 32, marginTop: 10 }}>Your next opportunity won&apos;t wait</span>
          <span style={bodyS}>Market Radar watches for them and tells you when it&apos;s time to make the call.</span>
          <button className="btn-dark" style={{ height: 52, marginTop: 8 }} onClick={() => go("signup")}>Show me opportunities</button>
        </div>
      </>}

      {step === "signup" && <>
        <OppPins calm items={opps} shown={() => true} lit={onTypes} />
        <SignUp key={jk} startSent={jv.sent} onBack={back} onDone={v => { setVia(v); go("name"); }} />
      </>}

      {step === "name" && <>
        <OppPins calm items={opps} shown={() => true} lit={onTypes} />
        <NameStep prefill={via === "email" ? null : app.user.name} onBack={back} onDone={() => finish()} />
      </>}


    </>
  );
}

// ---------------------------------------------------------------------------
// Landing: it plays by itself (31 Dec, Jimsy: "that one button press is quite redundant, we need it
// to feel alive the moment you arrive"). The panel opens on a home with only what others see (the
// photo, the address, the asking price) over plain price pins. A beat later the wave runs through
// the pins, the ROI heat comes up and the same home fills in with what Breezy sees; then the homes
// take turns, the map leaning towards each. One button: it asks for the location and the scan follows.
const STEP_MS = 5000;
function Landing({ opps, seen, onSeen, onStart }: { opps: Listing[]; /** What Breezy sees is on. */ seen: boolean; onSeen: () => void; onStart: () => void }) {
  const { map } = useMapCtx();
  // The welcome first (components/onboarding/Welcome): the house lands, then the pins come out of it.
  const wel = useWelcome(!seen), welcome = wel.phase < 5;
  // Every pin shown takes part, so any of them can be picked (18 Dec toolbar comment). The round
  // starts on the home with the most to show.
  const cycle = useMemo(() => {
    const L = opps.slice(0, 16), best = L.reduce((b, l, i) => (l.sqft > 0 && l.roi + l.ub > L[b].roi + L[b].ub ? i : b), 0);
    return [...L.slice(best), ...L.slice(0, best)];
  }, [opps]);
  const [ci, setCi] = useState(0);
  const [round, setRound] = useState(0); // restarts the timer when a pin is picked again
  const some = cycle.length > 0;
  const seenCb = useRef(onSeen); seenCb.current = onSeen;
  // Long enough to read the plain prices, longer when recording (/reel, take 01).
  useEffect(() => { if (seen || !some || welcome) return; const t = setTimeout(() => seenCb.current(), isReel() ? 3200 : 1700); return () => clearTimeout(t); }, [seen, some, welcome]);
  // One home every STEP_MS; picking a pin shows that home and starts its timer from there.
  useEffect(() => {
    if (!seen || !some) return;
    const t = setTimeout(() => setCi(i => (i + 1) % cycle.length), STEP_MS);
    return () => clearTimeout(t);
  }, [seen, ci, round, some, cycle.length]);
  const pick = (l: Listing) => { const i = cycle.findIndex(x => x.id === l.id); if (i < 0) return; setCi(i); setRound(r => r + 1); };
  // The server can't know a recording's own homes (?reel=1), so the first home comes in on mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const sel = mounted && some ? cycle[ci % cycle.length] : null;
  // The map leans a third of the way to the home on show, until the visitor moves it themselves.
  const base = useRef<{ lng: number; lat: number } | null>(null), held = useRef(false);
  useEffect(() => { base.current = null; }, [cycle]);
  useEffect(() => {
    if (!map) return;
    const hold = (e: any) => { if (e?.originalEvent) held.current = true; };
    map.on("dragstart", hold); map.on("zoomstart", hold);
    return () => { map.off("dragstart", hold); map.off("zoomstart", hold); };
  }, [map]);
  useEffect(() => {
    if (!map || !sel || !seen || held.current || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    if (!base.current) { const c = map.getCenter(); base.current = { lng: c.lng, lat: c.lat }; }
    const b = base.current;
    map.easeTo({ center: [b.lng + (sel.lng - b.lng) * 0.33, b.lat + (sel.lat - b.lat) * 0.33], duration: 2200 });
  }, [map, sel, seen]);
  return <>
    {/* Short windows: the line gives way to Max build and Profit potential. */}
    <style>{`@media (max-height: 740px) { .bz-land-sub { display: none } }`}</style>
    {!welcome && <LandingPins items={cycle} breezy={seen} selId={sel?.id} onPick={pick} />}
    <Welcome phase={wel.phase} ready={wel.ready} left={PAD + PANEL + 40} onSkip={wel.skip} />
    {/* One panel (18 Dec toolbar comments): a light version of the property panel, then the copy and the way on. */}
    <div style={{ ...panelS(), padding: 0, gap: 0, overflow: "hidden" }}>
      <div style={{ flex: "none", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px 12px" }}>
        <span style={{ width: 76, height: 26, background: "var(--ink)", WebkitMask: "url(/brand/splash-wordmark.svg) left center/contain no-repeat", mask: "url(/brand/splash-wordmark.svg) left center/contain no-repeat" }} />
        <a href="/login" className="btn-soft" style={{ height: 34, padding: "0 14px", fontSize: 14, textDecoration: "none" }}>Log in</a>
      </div>
      <div className="no-scrollbar" style={{ flex: "1 1 0", minHeight: 0, overflowY: "auto", padding: "0 16px" }}>
        {welcome ? <WelcomeWords phase={wel.phase} /> : sel && <LiteProperty key={`${sel.id}-${round}`} l={sel} i={ci % cycle.length} n={cycle.length} ms={STEP_MS} seen={seen} />}
      </div>
      <div style={{ flex: "none", display: "flex", flexDirection: "column", gap: 8, padding: "16px 28px 24px", boxShadow: "inset 0 1px 0 rgba(13,12,12,.06)" }}>
        <span style={{ ...titleS, fontSize: 30, textAlign: "center" }}>Your next deal lives here</span>
        <span className="bz-land-sub" style={{ ...bodyS, fontSize: 15, lineHeight: "21px", textAlign: "center" }}>Get property insights to spot potential and move on the right opportunities faster.</span>
        <button className="btn-dark" style={{ height: 52, marginTop: 8, fontSize: 16 }} onClick={onStart}><i className="ph-bold ph-navigation-arrow" />Find opportunities near me</button>
      </div>
    </div>
  </>;
}

/** A figure that counts up to `to` once `on`. */
function useCountUp(to: number, on: boolean, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) { setV(0); return; }
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) { setV(to); return; }
    let r = 0; const t0 = performance.now();
    const f = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); setV(k === 1 ? to : to * (1 - Math.pow(1 - k, 3))); if (k < 1) r = requestAnimationFrame(f); };
    r = requestAnimationFrame(f);
    return () => cancelAnimationFrame(r);
  }, [to, on, ms]);
  return v;
}

/** The light property panel (18 Dec toolbar comment): the product's panel without its tabs,
 *  Get comps, allowance chips, status tag or footer actions. Until `seen`, only what any listing
 *  site shows: the photo, the address, the specs and the asking price. Then the signal, the quick
 *  estimate, Max build and Profit potential come in (the same figures as the product's panel). A
 *  timer along the top of the photo shows when the next home comes, one segment per home. */
function LiteProperty({ l, i, n, ms, seen }: { l: Listing; i: number; n: number; ms: number; seen: boolean }) {
  const d = useMemo(() => listingDetail(l), [l]);
  const { maxBuild, profit } = useMemo(() => { const { p, sc } = upsideOf(l); return { maxBuild: siteOf(l).ub, profit: ledger(p, sc.rec, {}).profit }; }, [l]);
  const est = useCountUp(l.qe.value, seen), mb = useCountUp(maxBuild, seen), pr = useCountUp(Math.max(0, profit), seen);
  const stats: [string, string][] = [[String(l.beds), "Bed"], [String(l.baths), "Bath"], [l.sqft.toLocaleString("en-US"), "ft² Home"], [String(l.lotAc), "/ac Lot"], ["$" + d.hoa, "/mo HOA"]];
  const IN = "cubic-bezier(.2,.8,.2,1)";
  const comeIn = (at: number): React.CSSProperties => ({ opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(10px)", transition: `opacity .4s ease ${at}ms, transform .5s ${IN} ${at}ms` });
  const lbS: React.CSSProperties = { display: "flex", alignItems: "center", gap: 6, font: "700 11px/14px var(--font-sans)", letterSpacing: ".08em", textTransform: "uppercase", color: "rgb(98,90,89)" };
  const tile = (lb: string, ic: string, v: string, c: string, at: number) => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, padding: "10px 14px", borderRadius: 16, background: "rgb(247,243,241)", ...comeIn(at) }}>
      <span style={lbS}><img src={ic} alt="" width={14} height={14} />{lb}</span>
      <span style={{ font: "300 26px/1.1 var(--font-sans)", color: c, fontVariantNumeric: "tabular-nums" }}>{v}</span>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, animation: "fadeIn .4s ease both" }}>
      {/* The photo gives way on short windows, so Max build and Profit potential stay in view. */}
      <div style={{ position: "relative", height: "clamp(120px, calc(100vh - 626px), 280px)", borderRadius: 20, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `url(${l.photos[0]}) center/cover`, animation: `bzLandDrift ${ms + 1500}ms ease-out both` }} />
        <div aria-label={`Home ${i + 1} of ${n}`} style={{ position: "absolute", left: 12, right: 12, top: 12, display: "flex", gap: 4, opacity: seen ? 1 : 0, transition: "opacity .4s" }}>
          {Array.from({ length: n }, (_, k) => (
            <span key={k} style={{ flex: 1, height: 3, borderRadius: 9999, background: "rgba(255,255,255,.45)", overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", background: "#fff", transformOrigin: "0 50%", transform: k < i ? "none" : "scaleX(0)", animation: seen && k === i ? `gcFill ${ms}ms linear both` : undefined }} />
            </span>
          ))}
        </div>
        <span style={{ position: "absolute", left: 12, bottom: 12, display: "flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px 0 4px", borderRadius: 9999, background: "rgba(253,252,252,.92)", font: "700 12px/28px var(--font-sans)", ...comeIn(150) }}><SignalDot type={l.opp} size={20} icon={11} />{radarLabel(l)}</span>
      </div>
      <div style={{ padding: "4px 6px 0", display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <span style={{ font: "300 22px/1.2 var(--font-sans)", letterSpacing: "-.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.addr}</span>
          <span style={{ flex: "none", font: "700 15px/20px var(--font-sans)" }}>{fullPrice(l.price)}</span>
        </span>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {stats.map(([v, lb]) => <span key={lb} style={{ display: "flex", flexDirection: "column", gap: 2 }}><span style={{ font: "400 16px/20px var(--font-sans)" }}>{v}</span><span style={{ font: "400 12px/16px var(--font-sans)", color: "rgb(98,90,89)" }}>{lb}</span></span>)}
        </div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10, paddingBottom: 12 }}>
          {/* Before: where the read-out will be, a line saying what this view is. */}
          <span aria-hidden={seen} style={{ position: "absolute", inset: "0 0 12px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, boxShadow: "inset 0 0 0 1px rgba(13,12,12,.07)", ...smallS, fontSize: 14, opacity: seen ? 0 : 1, transition: "opacity .25s" }}>This is what others see</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: "10px 14px", borderRadius: 16, background: "#fff", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.08),0 4px 14px rgba(30,18,12,.06)", ...comeIn(250) }}>
            <span style={lbS}><i className="ph-fill ph-lightning" style={{ fontSize: 12 }} />Quick estimate</span>
            <span style={{ font: "300 28px/1.1 var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>~{shortPrice(est)}</span>
            <span style={{ font: "400 13px/18px var(--font-sans)", color: "rgb(98,90,89)" }}>{shortPrice(l.qe.lo)} – {shortPrice(l.qe.hi)} · from nearby sales</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {tile("Max build", "/ui/act-target.svg", `${Math.round(mb)}%`, "rgb(147,89,75)", 370)}
            {tile("Profit potential", "/ui/act-chart.svg", profit > 0 ? shortPrice(pr) : "None", "rgb(13,87,57)", 490)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The landing's pins (21 Dec, William: "the pins lift and drop differently between the two
 *  toggles", for the sizzle reel). Every home keeps one anchor with both faces on it, so a price
 *  pill turns into its signal marker in place, in a wave out from the middle of the pins:
 *  - to "What Breezy sees": the white price pill sinks into the map, then the signal marker lifts
 *    out of the same spot with an overshoot, a soft shadow under it and a ring rippling at its foot;
 *  - back to "What others see": the marker lifts away and the price pill drops back with a bounce.
 *  First render plays the price pills dropping in. Transitions (not keyframes), so a toggle
 *  pressed mid-wave reverses from where each pin is. */
function LandingPins({ items, breezy, selId, onPick }: { items: Listing[]; breezy: boolean; selId?: number | null; onPick: (l: Listing) => void }) {
  const { map } = useMapCtx();
  const anchor = useAnchors();
  // "init": first paint, only the visible face at its entry start; "prep": one frame after a
  // switch, the incoming face jumps (no transition) to where it enters from, the outgoing face
  // still showing; "go": both animate.
  const [stage, setStage] = useState<"init" | "prep" | "go">("init");
  const [flips, setFlips] = useState(0); // replays the ripple on each switch to Breezy
  const was = useRef(breezy);
  useEffect(() => {
    if (was.current !== breezy) { was.current = breezy; setStage("prep"); if (breezy) setFlips(n => n + 1); }
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setStage("go")); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [breezy]);
  // Wave order: by distance from the middle of the pins, 55 ms apart.
  const order = useMemo(() => {
    if (!items.length) return new Map<number, number>();
    const cx = items.reduce((t, l) => t + l.lng, 0) / items.length, cy = items.reduce((t, l) => t + l.lat, 0) / items.length;
    const k = Math.cos((cy * Math.PI) / 180);
    const r = [...items].sort((a, b) => Math.hypot((a.lng - cx) * k, a.lat - cy) - Math.hypot((b.lng - cx) * k, b.lat - cy));
    return new Map(r.map((l, i) => [l.id, i]));
  }, [items]);
  if (!map) return null;
  const BOUNCE = "cubic-bezier(.34,1.56,.64,1)", SINK = "cubic-bezier(.55,0,.75,.2)";
  const go = stage === "go";
  const PILL = "translate(-50%,-50%)", PIN = "translate(-50%,calc(-100% + 12px))";
  return (
    <MapOverlay>
      <style>{`@keyframes bzLandDrift { from { transform: scale(1.09) } to { transform: scale(1) } } @keyframes bzLandRipple { 0% { opacity: .6; transform: translate(-50%,-50%) scale(.2) } 100% { opacity: 0; transform: translate(-50%,-50%) scale(2.6) } }`}</style>
      {items.map(l => {
        const d = (order.get(l.id) ?? 0) * 55, sel = selId === l.id;
        const inT = (dur: number) => `transform ${dur}s ${BOUNCE} ${d + 140}ms, opacity .2s ease ${d + 140}ms`;
        const outT = `transform .3s ${SINK} ${d}ms, opacity .22s ease ${d + 70}ms`;
        // What others see: the white price pill. In: drops from above with a bounce. Out: sinks into the map.
        const pill = !breezy
          ? (go ? { transform: PILL, opacity: 1, transition: inT(0.55) } : { transform: `${PILL} translateY(-24px) scale(.8)`, opacity: 0, transition: "none" })
          : (go ? { transform: `${PILL} translateY(8px) scale(.55,.35)`, opacity: 0, transition: outT } : stage === "prep" ? { transform: PILL, opacity: 1, transition: "none" } : { transform: PILL, opacity: 0, transition: "none" });
        // What Breezy sees: the signal marker. In: rises out of the ground with an overshoot. Out: lifts off upward.
        const pin = breezy
          ? (go ? { transform: PIN, opacity: 1, transition: inT(0.6) } : { transform: `${PIN} translateY(16px) scale(.25)`, opacity: 0, transition: "none" })
          : (go ? { transform: `${PIN} translateY(-28px) scale(.7)`, opacity: 0, transition: outT } : stage === "prep" ? { transform: PIN, opacity: 1, transition: "none" } : { transform: PIN, opacity: 0, transition: "none" });
        const up = breezy && go;
        return (
          <div key={l.id} ref={anchor(l.id, [l.lng, l.lat])} style={{ ...ANCHOR_STYLE, zIndex: sel ? 30 : 20 }}>
            {/* the ground shadow under a lifted marker */}
            <span style={{ position: "absolute", left: 0, top: 0, width: 26, height: 8, borderRadius: "50%", background: "rgba(30,18,12,.28)", filter: "blur(2px)", pointerEvents: "none",
              transform: `translate(-50%,-50%) scale(${up ? 1 : 0.2})`, opacity: up ? 1 : 0, transition: up ? `transform .5s ease ${d + 180}ms, opacity .4s ease ${d + 180}ms` : `transform .25s ease ${d}ms, opacity .2s ease ${d}ms` }} />
            {up && flips > 0 && <span key={flips} style={{ position: "absolute", left: 0, top: 0, width: 34, height: 34, borderRadius: "50%", opacity: 0, pointerEvents: "none", boxShadow: "0 0 0 2px rgba(255,255,255,.95), 0 0 0 5px rgba(175,127,113,.35)", animation: `bzLandRipple .9s cubic-bezier(.2,.8,.2,1) ${d + 180}ms backwards` }} />}
            <span style={{ position: "absolute", left: 0, top: 0, height: 26, padding: "0 10px", display: "flex", alignItems: "center", borderRadius: 9999, background: sel ? "var(--ink)" : "#fff", color: sel ? "#fff" : undefined, boxShadow: "0 2px 8px rgba(30,18,12,.16)", font: "700 12px/26px var(--font-sans)", whiteSpace: "nowrap", pointerEvents: "none", transformOrigin: "50% 100%", ...pill }}>{shortPrice(l.price)}</span>
            <button aria-label={radarLabel(l)} onClick={e => { e.stopPropagation(); if (breezy) onPick(l); }} tabIndex={breezy ? 0 : -1}
              style={{ position: "absolute", left: 0, top: 0, display: "flex", padding: 0, border: "none", background: "none", cursor: breezy ? "pointer" : "default", pointerEvents: breezy ? "auto" : "none", transformOrigin: "50% 100%", ...pin }}>
              <span style={{ display: "flex", transform: "scale(1.25)", transformOrigin: "50% 100%" }}>
                <RadarPin l={l} kind={l.opp} label={radarLabel(l)} dark={sel} pulse={up && !sel} />
              </span>
            </button>
          </div>
        );
      })}
    </MapOverlay>
  );
}

// ---------------------------------------------------------------------------
// Scan: the radar sweep, then "n opportunities in …" and the builder button, which runs by
// itself after a beat (16 Dec sync, Jimsy: "just after you scan, push them through"; the
// AI comps pattern: a fill across the button, paused while the pointer rests on it).
function Scan({ opps, n, counts, area, onNext, onBack }: { opps: Listing[]; n: number; counts: Record<string, number>; area: string; onNext: () => void; onBack: () => void }) {
  const done = n >= opps.length && opps.length > 0;
  const [line, setLine] = useState(0);
  const [hold, setHold] = useState(false);
  const LINES = ["Finding your opportunities…", "Scanning listings…", "Checking zoning…", "Matching recent sales…", "Finding owners…"];
  useEffect(() => { if (done) return; const id = setInterval(() => setLine(i => (i + 1) % LINES.length), 900); return () => clearInterval(id); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    <RadarSweep active={!done} />
    <OppPins calm items={opps} shown={(_, i) => i < n} />
    <div style={{ ...panelS(), gap: 18 }}>
      <BackBtn onClick={onBack} />
      <span style={{ display: "flex", alignItems: "center", gap: 8, font: "700 13px/16px var(--font-sans)", color: "var(--clay-dark)" }}><i className="ph-bold ph-navigation-arrow" />{area}</span>
      {!done ? <>
        <span style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
          <span style={{ font: "300 72px/1 var(--font-sans)", letterSpacing: "-2px", fontVariantNumeric: "tabular-nums" }}>{n}</span>
          <span style={{ paddingBottom: 8, font: "400 18px/22px var(--font-sans)" }}>opportunities<br />found so far</span>
        </span>
        <span key={line} style={{ ...bodyS, animation: "fadeIn .3s ease both" }}>{LINES[line]}</span>
        <span style={{ height: 6, borderRadius: 9999, background: "rgba(13,12,12,.06)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${(n / Math.max(1, opps.length)) * 100}%`, background: "var(--clay)", transition: "width .3s" }} /></span>
      </> : <>
        <span style={{ ...titleS, animation: "riseIn .4s ease both" }}>{opps.length} opportunities around {area}</span>
        <span style={bodyS}>Personalize your Market Radar to find the best opportunities in your market.</span>
      </>}
      <div style={{ display: "flex", flexDirection: "column" }}>
        {SIGNALS.filter(s => s.k !== "owner").map(s => (
          <span key={s.k} style={{ display: "flex", alignItems: "center", gap: 12, height: 40, boxShadow: "inset 0 -1px 0 rgba(13,12,12,.06)" }}>
            <SigIcon k={s.k} size={26} />
            <span style={{ flex: 1, font: "400 15px/20px var(--font-sans)" }}>{s.lb}</span>
            <span style={{ font: "700 16px/20px var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>{counts[s.k] || 0}</span>
          </span>
        ))}
      </div>
      <span style={{ flex: 1 }} />
      <button className="btn-dark" disabled={!done} onClick={onNext} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        style={{ position: "relative", overflow: "hidden", height: 52, opacity: done ? 1 : 0.45, transition: "opacity .3s" }}>
        {done && <span aria-hidden onAnimationEnd={onNext} style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", background: "linear-gradient(90deg,rgba(175,127,113,.55),rgba(140,110,200,.55))", animation: "gcFill 3.6s linear .6s both", animationPlayState: hold ? "paused" : "running" }} />}
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>Personalize your Market Radar<i className="ph-bold ph-arrow-right" /></span>
      </button>
    </div>
  </>;
}

// ---------------------------------------------------------------------------
// The Market Radar builder, matched to the mobile card (29 Dec, William: "simplify this card so that
// we have more emphasis on the image", no "Are you interested in"; Figma "Onboarding redesign"
// 1374:58006): a stack of cards, each one big illustration (public/radar), the signal and one line.
// Swipe or drag it, ✕ / ✓, or ← / →. "Add everything" turns into "Let's go" from 5. The map lights
// that signal's pins.
const FLY_MS = 320;
/** Mobile's data strip along the foot of the card (Figma 1374:59354 / 59443) with a home from the scan, on the
    card's own colour under a hairline (29 Dec toolbar comment: one unified colour, no container round the image).
    High ROI and High build potential carry mobile's own line; the other signals show the home's three figures (29 Dec, William). */
function CardHome({ l, k }: { l: Listing; k: SigK }) {
  const lbS: React.CSSProperties = { font: "400 13px/17px var(--font-sans)", letterSpacing: ".01em", color: "rgb(98,90,89)", whiteSpace: "nowrap" };
  const valS: React.CSSProperties = { font: "700 20px/25px var(--font-sans)", letterSpacing: "-.01em", color: "rgb(18,18,18)", whiteSpace: "nowrap" };
  const cells: [string, string][] = k === "roi" ? [["Estimated ROI", `${l.roi}% return`]]
    : k === "ub" ? [["Room to grow", `${l.sqft.toLocaleString("en-US")} ft² → ${(Math.round(l.sqft / (1 - l.ub / 100) / 10) * 10).toLocaleString("en-US")} ft²`]]
    : [["Estimate", shortPrice(l.qe.value)], ["ROI", `${l.roi}%`], ["Underbuilt", `${l.ub}%`]];
  return (
    <span data-card-home style={{ alignSelf: "stretch", margin: "4px 0 0", padding: "14px 0 16px", borderTop: "1px solid rgba(58,42,38,.12)", display: "flex", flexDirection: "column", gap: 6, textAlign: "center" }}>
      <span style={{ display: "grid", gridTemplateColumns: `repeat(${cells.length},minmax(0,1fr))` }}>
        {cells.map(([lb, v], n) => (
          <span key={lb} style={{ display: "flex", flexDirection: "column", gap: 1, borderLeft: n ? "1px solid rgba(58,42,38,.12)" : undefined }}>
            <span style={lbS}>{lb}</span><span style={valS}>{v}</span>
          </span>
        ))}
      </span>
      <span style={{ ...lbS, overflow: "hidden", textOverflow: "ellipsis" }}>{l.addr}</span>
    </span>
  );
}

function Builder({ opps, area, ans, setAns, onDone, onBack, startBuilding }: { startBuilding?: boolean; opps: Listing[]; area: string; ans: Partial<Record<SigK, boolean>>; setAns: React.Dispatch<React.SetStateAction<Partial<Record<SigK, boolean>>>>; onDone: () => void; onBack: () => void }) {
  const [i, setI] = useState(0);
  const [fly, setFly] = useState<"L" | "R" | null>(null);
  const [dx, setDx] = useState(0);
  const [touched, setTouched] = useState(false); // the first card sways until it is touched (mobile's swipe hint)
  const from = useRef<number | null>(null); // pointer x where the drag began
  const [building, setBuilding] = useState(false);
  useEffect(() => { if (startBuilding) { setI(SIGNALS.length); setBuilding(true); const t = setTimeout(onDone, 1900); return () => clearTimeout(t); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const s = SIGNALS[Math.min(i, SIGNALS.length - 1)];
  const added = SIGNALS.filter(x => ans[x.k]).length, enough = added >= MIN_PICKS;
  const homeOf = (k: SigK) => k === "owner" ? opps[2] || null
    : (k === "ub" && opps.find(l => l.opp === k && l.sqft > 0 && l.ub >= 35 && l.ub <= 65)) || opps.find(l => l.opp === k) || null;
  const ex = homeOf(s.k);
  const build = () => { setBuilding(true); setTimeout(onDone, 1900); };
  const answer = (yes: boolean) => {
    if (fly || building || i >= SIGNALS.length) return;
    setFly(yes ? "R" : "L");
    setTimeout(() => {
      setAns(a => ({ ...a, [s.k]: yes })); setFly(null); setDx(0);
      if (i + 1 >= SIGNALS.length) { setI(SIGNALS.length); build(); } else setI(i + 1);
    }, FLY_MS);
  };
  const addAll = () => { const a: Partial<Record<SigK, boolean>> = {}; SIGNALS.forEach(x => { a[x.k] = true; }); setAns(a); setI(SIGNALS.length); build(); };
  const ref = useRef(answer); ref.current = answer;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") ref.current(true); else if (e.key === "ArrowLeft") ref.current(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const drop = () => { if (from.current === null) return; from.current = null; if (Math.abs(dx) > 90) answer(dx > 0); else setDx(0); };
  const round: React.CSSProperties = { width: 56, height: 56, border: "none", borderRadius: 9999, cursor: "pointer", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", padding: 0 };
  const stamp = (yes: boolean, on: number) => (
    <span aria-hidden style={{ position: "absolute", left: "50%", top: "36%", zIndex: 4, height: 48, padding: "0 22px", display: "flex", alignItems: "center", borderRadius: 9999, background: yes ? "var(--ink)" : "rgb(253,252,252)", color: yes ? "rgb(253,252,252)" : "var(--ink)", boxShadow: "0 4px 14px rgba(18,18,18,.18)", font: "700 18px/22px var(--font-sans)", whiteSpace: "nowrap", transform: `translate(-50%,-50%) rotate(${yes ? -8 : 8}deg) scale(${0.85 + 0.15 * on})`, opacity: on, pointerEvents: "none" }}>{yes ? "Add to radar" : "Not now"}</span>
  );
  return <>
    <OppPins items={opps} shown={() => true} labels={!building && s.k !== "owner" /* every home is lit then: the labels would pile up */}
      lit={l => building ? !!ans[l.opp] || added === 0 : s.k === "owner" || l.opp === s.k} selId={building ? null : ex?.id} />
    <div style={{ ...panelS(540), gap: 20, overflowX: "hidden" }}>
      <BackBtn onClick={onBack} />
      {building ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
          <img src="/iso/radar-clear.webp" alt="" style={{ width: 160, height: 160 }} />
          <span style={{ ...titleS, fontSize: 28 }}>Personalizing your Market Radar…</span>
          <span style={bodyS}>{added} of {SIGNALS.length} signals on around {area}</span>
        </div>
      ) : <>
        <span className="bz-radar-title" style={{ ...titleS, fontSize: 28, lineHeight: "34px", textAlign: "center" }}>Personalize your Market Radar</span>

        {/* The stack: the next two cards wait behind and step forward as the front one leaves. */}
        <div style={{ position: "relative", flex: "1 1 auto", minHeight: 340, maxHeight: 600, marginBottom: 20 }}>
          {SIGNALS.slice(i, i + 3).map((x, n) => {
            const front = n === 0, k = Math.max(0, n - (fly ? 1 : 0)), x0 = fly ? (fly === "R" ? 640 : -640) : dx, home = homeOf(x.k);
            return (
              <div key={x.k} data-radar-card={front ? x.k : undefined} aria-hidden={!front || undefined}
                onPointerDown={front ? e => { if (fly) return; setTouched(true); from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } : undefined}
                onPointerMove={front ? e => { if (from.current !== null) setDx(e.clientX - from.current); } : undefined}
                onPointerUp={front ? drop : undefined} onPointerCancel={front ? drop : undefined}
                style={{ position: "absolute", inset: 0, zIndex: 3 - n, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: home && x.k !== "owner" ? "16px 16px 0" : "16px 16px 28px", overflow: "hidden", borderRadius: 28, textAlign: "center",
                  background: ["rgb(245,240,238)", "rgb(240,233,230)", "rgb(235,226,222)"][k], boxShadow: "0 1px 2px rgba(18,18,18,.04),0 6px 18px rgba(58,42,38,.1)", transformOrigin: "50% 100%",
                  transform: front ? `translateX(${x0}px) rotate(${fly ? (fly === "R" ? 22 : -22) : dx / 18}deg)` : `translateY(${k * 10}px) scale(${1 - k * 0.05})`,
                  transition: front && from.current !== null ? "none" : `transform ${FLY_MS}ms cubic-bezier(.3,.7,.3,1),background ${FLY_MS}ms`,
                  animation: front && i === 0 && !touched && !fly ? "radarHint 4.2s cubic-bezier(.45,0,.25,1) 1.4s infinite both" : undefined, cursor: front ? "grab" : undefined, touchAction: "pan-y", userSelect: "none" }}>
                {front && stamp(true, fly === "R" ? 1 : Math.max(0, Math.min(1, dx / 80)))}
                {front && stamp(false, fly === "L" ? 1 : Math.max(0, Math.min(1, -dx / 80)))}
                {/* The waiting cards stay blank; the next one shows as the front card is dragged away, as on mobile. */}
                <div style={{ alignSelf: "stretch", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: k === 0 ? 1 : n === 1 ? Math.min(1, Math.abs(dx) / 120) : 0, transition: from.current !== null ? "none" : `opacity ${FLY_MS}ms` }}>
                <span style={{ alignSelf: "stretch", flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <img src={`/radar/${x.k}.webp`} alt="" draggable={false} style={{ width: "80%", height: "80%", objectFit: "contain", pointerEvents: "none" }} />
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 10, height: 44, padding: "0 18px 0 8px", marginTop: 4, borderRadius: 9999, background: "#fff", boxShadow: "0 1px 3px rgba(30,18,12,.1)", font: "700 18px/22px var(--font-sans)" }}><SigIcon k={x.k} size={30} />{x.lb}</span>
                <span style={{ maxWidth: 340, font: "400 16px/24px var(--font-sans)", color: "rgb(73,67,65)", textWrap: "balance" } as React.CSSProperties}>{x.d}</span>
                {home && x.k !== "owner" && <CardHome l={home} k={x.k} />}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <button onClick={() => answer(false)} aria-label="Not now" title="Not now (←)" style={{ ...round, background: "#fff", boxShadow: "0 0 0 1px rgba(13,12,12,.1),0 6px 16px rgba(30,18,12,.12)" }}><i className="ph-bold ph-x" /></button>
          <span aria-live="polite" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 140 }}>
            <span style={{ font: "400 15px/20px var(--font-sans)" }}>{added} of {SIGNALS.length} added</span>
            <span style={smallS}>{enough ? "You can add more" : `Add at least ${MIN_PICKS}`}</span>
          </span>
          <button onClick={() => answer(true)} aria-label="Add to radar" title="Add to radar (→)" style={{ ...round, background: "rgb(13,87,57)", color: "#fff" }}><i className="ph-bold ph-check" /></button>
        </div>
        <button className="btn-dark" style={{ flex: "none", height: 52 }} onClick={enough ? build : addAll}>{enough ? "Let's go" : "Add everything"}</button>
      </>}
    </div>
  </>;
}

// ---------------------------------------------------------------------------
// Sign up: Google, Apple or email (a 6-digit code, no password). Existing iPhone users log in
// with the QR (/login). Mobile: "Find your next deal · Create your free account".
function SignUp({ onBack, onDone, startSent }: { onBack: () => void; onDone: (via: "google" | "apple" | "email") => void; startSent?: boolean }) {
  const [email, setEmail] = useState(startSent ? "james.carter@compass.com" : "");
  const [sent, setSent] = useState(!!startSent);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const ok = /\S+@\S+\.\S+/.test(email);
  const go = (v: "google" | "apple" | "email") => { setBusy(v); setTimeout(() => onDone(v), 800); };
  const spin = <span style={{ width: 16, height: 16, borderRadius: 9999, border: "2px solid rgba(128,128,128,.3)", borderTopColor: "currentColor", animation: "spin .8s linear infinite" }} />;
  const input: React.CSSProperties = { height: 52, padding: "0 18px", border: "none", borderRadius: 9999, background: "rgb(244,241,240)", font: "400 16px/22px var(--font-sans)", outline: "none" };
  return (
    <div style={{ ...panelS(), justifyContent: "center", gap: 16 }}>
      <BackBtn onClick={sent ? () => setSent(false) : onBack} />
      {!sent ? <>
        <span style={{ ...titleS, textAlign: "center" }}>Find your next deal</span>
        <span style={{ ...bodyS, textAlign: "center" }}>Create your free account and start making moves in your market.</span>
        <button onClick={() => go("google")} className="btn-dark" style={{ height: 52, marginTop: 8 }}>{busy === "google" ? spin : <GoogleG />}Continue with Google</button>
        <button onClick={() => go("apple")} className="btn-dark" style={{ height: 52 }}>{busy === "apple" ? spin : <i className="ph-fill ph-apple-logo" style={{ fontSize: 18 }} />}Continue with Apple</button>
        <span style={{ display: "flex", alignItems: "center", gap: 12, ...smallS }}><span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />or<span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} /></span>
        <form onSubmit={e => { e.preventDefault(); if (ok) setSent(true); }} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" aria-label="Email" style={input} />
          <button type="submit" className="btn-soft" disabled={!ok} style={{ height: 52, opacity: ok ? 1 : .55 }}>Sign up with email</button>
        </form>
      </> : <>
        <span style={{ ...titleS, textAlign: "center" }}>Check your email</span>
        <span style={{ ...bodyS, textAlign: "center" }}>We sent a 6-digit verification code to <b style={{ color: "var(--ink)" }}>{email}</b></span>
        <form onSubmit={e => { e.preventDefault(); if (code.length === 6) go("email"); }} style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
          <input autoFocus inputMode="numeric" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" aria-label="6-digit code"
            style={{ ...input, textAlign: "center", letterSpacing: ".5em", font: "700 22px/22px var(--font-sans)" }} />
          <button type="submit" className="btn-dark" disabled={code.length < 6} style={{ height: 52, opacity: code.length === 6 ? 1 : .5 }}>{busy === "email" ? spin : null}Continue</button>
        </form>
        <button className="btn-ghost" style={{ alignSelf: "center", ...smallS }} onClick={() => setCode("482913")}>Didn&apos;t get it? Resend code</button>
      </>}
      <span style={{ ...smallS, textAlign: "center", marginTop: 8 }}>Already have an account? <a href="/login" style={{ color: "var(--ink)", fontWeight: 700, textDecoration: "none" }}>Log in</a></span>
      <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--fg-3)", textAlign: "center" }}>By creating an account, you accept the <u>Terms of Use</u> and have read the <u>Privacy Policy</u>.</span>
    </div>
  );
}

function NameStep({ prefill, onBack, onDone }: { prefill: string | null; onBack: () => void; onDone: () => void }) {
  const [first, setFirst] = useState(prefill ? prefill.split(" ")[0] : "");
  const [last, setLast] = useState(prefill ? prefill.split(" ").slice(1).join(" ") : "");
  const field = (lb: string, v: string, set: (s: string) => void, auto?: boolean) => (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={smallS}>{lb}</span>
      <input autoFocus={auto} value={v} onChange={e => set(e.target.value)} style={{ height: 52, padding: "0 18px", border: "none", borderRadius: 16, background: "rgb(244,241,240)", font: "400 17px/22px var(--font-sans)", outline: "none" }} />
    </label>
  );
  return (
    <form onSubmit={e => { e.preventDefault(); if (first.trim()) onDone(); }} style={{ ...panelS(), justifyContent: "center", gap: 18 }}>
      <BackBtn onClick={onBack} />
      <span style={{ ...titleS, textAlign: "center" }}>What&apos;s your name?</span>
      {field("First name", first, setFirst, true)}
      {field("Last name", last, setLast)}
      <button type="submit" className="btn-dark" disabled={!first.trim()} style={{ height: 52, marginTop: 6, opacity: first.trim() ? 1 : .5 }}>Confirm</button>
    </form>
  );
}

// ---------------------------------------------------------------------------

/** The market picked is outside coverage (mobile: "Market outside coverage"). Web: get emailed
 *  when it goes live, or explore Silver Lake (the demo market) in the meantime. */
function MarketErr({ place, onBack, onSilverLake }: { place: string; onBack: () => void; onSilverLake: () => void }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const city = place.split(",")[0];
  return (
    <div style={{ ...panelS(), justifyContent: "center", gap: 16 }}>
      <BackBtn onClick={onBack} />
      <img src="/iso/empty-search.png" alt="" style={{ alignSelf: "center", height: 112 }} />
      <span style={{ ...titleS, textAlign: "center" }}>We&apos;re not in {city} yet</span>
      <span style={{ ...bodyS, textAlign: "center" }}>Breezy covers California and Dallas today, and we&apos;re adding markets every month. We&apos;ll email you when {city} goes live.</span>
      {done ? (
        <span style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderRadius: 16, background: "rgb(232,243,237)", font: "400 14px/19px var(--font-sans)" }}><i className="ph-fill ph-check-circle" style={{ fontSize: 20, color: "rgb(49,140,96)" }} />You&apos;re on the list for {city}.</span>
      ) : (
        <form onSubmit={e => { e.preventDefault(); if (/\S+@\S+\.\S+/.test(email)) setDone(true); }} style={{ display: "flex", gap: 8 }}>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" aria-label="Email" style={{ flex: 1, minWidth: 0, height: 52, padding: "0 18px", border: "none", borderRadius: 9999, background: "rgb(244,241,240)", font: "400 16px/22px var(--font-sans)", outline: "none" }} />
          <button type="submit" className="btn-soft" style={{ height: 52 }}>Notify me</button>
        </form>
      )}
      <span style={{ display: "flex", alignItems: "center", gap: 12, ...smallS }}><span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />or<span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} /></span>
      <button className="btn-dark" style={{ height: 52 }} onClick={onSilverLake}><i className="ph-bold ph-navigation-arrow" />Explore Silver Lake, Los Angeles</button>
      <button className="btn-soft" style={{ height: 52 }} onClick={onBack}>Try another market</button>
    </div>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} type="button" aria-label="Back" style={{ position: "absolute", left: 28, top: 28, width: 40, height: 40, border: "none", borderRadius: 9999, background: "rgb(244,241,240)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}><i className="ph-bold ph-arrow-left" /></button>;
}

/** A signal's round icon; owner contact details (not a map signal) gets the ink address book. */
function SigIcon({ k, size }: { k: SigK; size: number }) {
  if (k === "owner") return <span style={{ flex: "none", width: size, height: size, borderRadius: 9999, background: "linear-gradient(180deg,#F9DBB4,#AD740A)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 0 0 1px rgba(18,18,18,.24)" }}><i className="ph-fill ph-phone" style={{ fontSize: size * 0.55 }} /></span>;
  return <SignalDot type={k} size={size} icon={Math.round(size * 0.55)} />;
}

/** Three listing photos fanned out, as on the mobile landing. */
function PhotoStack({ ls }: { ls: Listing[] }) {
  if (ls.length < 3) return null;
  const t = ["rotate(-10deg) translate(-56px,8px)", "none", "rotate(10deg) translate(56px,8px)"];
  return (
    <div style={{ position: "relative", height: 96, display: "flex", justifyContent: "center", animation: "isoFloat .6s cubic-bezier(.2,.8,.2,1) backwards" }}>
      {[0, 2, 1].map(j => <span key={j} style={{ position: "absolute", top: 0, width: j === 1 ? 110 : 92, height: j === 1 ? 84 : 72, borderRadius: 12, border: "3px solid #fff", background: `url(${ls[j].photos[0]}) center/cover`, boxShadow: "0 8px 20px rgba(30,18,12,.18)", transform: t[j], zIndex: j === 1 ? 2 : 1 }} />)}
    </div>
  );
}


function RadarSweep({ active }: { active: boolean }) {
  return (
    <MapOverlay>
      <div style={{ position: "absolute", left: `calc(50% + ${(PAD + PANEL) / 2}px)`, top: "50%", width: 900, height: 900, transform: "translate(-50%,-50%)", pointerEvents: "none", opacity: active ? 1 : 0, transition: "opacity .8s" }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: "100%", height: "100%", borderRadius: "50%", background: "conic-gradient(from 0deg, rgba(175,127,113,0) 0deg, rgba(175,127,113,0) 300deg, rgba(175,127,113,.28) 360deg)", animation: "sweep 3.4s linear infinite", transform: "translate(-50%,-50%)" }} />
        {[0, 1, 2].map(k => <span key={k} style={{ position: "absolute", left: "50%", top: "50%", width: 300, height: 300, borderRadius: "50%", border: "1.5px solid rgba(175,127,113,.5)", animation: `ping 3s ease-out ${k}s infinite` }} />)}
      </div>
    </MapOverlay>
  );
}

// Google "G" mark (four-colour).
function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" style={{ flex: "none", display: "block" }} aria-label="Google">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** The radar-ready step's pins (mobile): the radar's homes as red alert bells with their label;
 *  the rest as white price pills with a small red bell. */
function BellPins({ items, on, compact }: { /** Many pins over a wide map: bells only, no labels or prices. */ compact?: boolean; items: Listing[]; on: (l: Listing) => boolean }) {
  const { map } = useMapCtx();
  const anchor = useAnchors();
  if (!map) return null;
  const bell = <svg width="28" height="32" viewBox="0 0 28 32" style={{ position: "absolute", left: 0, top: 0 }}><defs><linearGradient id="bzBell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E08F88" /><stop offset="1" stopColor="#C34137" /></linearGradient></defs><path d="M14 31c-1-2.6-3.2-4.9-6.1-7A13 13 0 1 1 20.1 24c-2.9 2.1-5.1 4.4-6.1 7Z" fill="url(#bzBell)" stroke="rgba(18,18,18,.24)" /></svg>;
  return (
    <MapOverlay>
      {items.map((l, i) => {
        const lit = on(l);
        return (
          <div key={l.id} ref={anchor(l.id, [l.lng, l.lat])} style={{ ...ANCHOR_STYLE, zIndex: lit ? 21 : 20 }}>
            {lit ? (
              <span style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%,calc(-100% + 12px))", display: "flex", flexDirection: "column", alignItems: "center", animation: `wavePop .55s cubic-bezier(.2,.8,.2,1) ${i * 60}ms backwards` }}>
                <span style={{ position: "relative", width: 28, height: 32, zIndex: 1 }}>
                  {!compact && <span style={{ position: "absolute", left: 3, top: 3, width: 22, height: 22, borderRadius: 9999, zIndex: -1, background: "rgba(214,53,41,.35)", animation: `sigPulse 2.2s cubic-bezier(.2,.6,.3,1) ${(l.id % 7) * 0.3}s infinite` }} />}
                  {bell}
                  <i className="ph-fill ph-bell" style={{ position: "absolute", left: 6, top: 6, width: 16, height: 16, fontSize: 15, lineHeight: "16px", textAlign: "center", color: "#fff" }} />
                </span>
                {!compact && <span style={{ marginTop: -2, height: 20, display: "flex", alignItems: "center", padding: "0 8px", borderRadius: 9999, whiteSpace: "nowrap", background: "var(--paper)", boxShadow: "0 1px 2px rgba(30,18,12,.1),0 4px 12px rgba(30,18,12,.16)", font: "700 12px/1.26 var(--font-sans)" }}>{radarLabel(l)}</span>}
              </span>
            ) : (
              <span style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%,-50%)", height: 26, padding: compact ? "0 4px" : "0 10px 0 4px", display: "flex", alignItems: "center", gap: 6, borderRadius: 9999, background: "#fff", boxShadow: "0 2px 8px rgba(30,18,12,.16)", font: "700 12px/26px var(--font-sans)", whiteSpace: "nowrap", animation: "fadeIn .35s ease backwards" }}>
                <span style={{ width: 18, height: 18, borderRadius: 9999, background: "linear-gradient(180deg,#E08F88,#C34137)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-fill ph-bell" style={{ fontSize: 10, color: "#fff" }} /></span>{!compact && shortPrice(l.price)}
              </span>
            )}
          </div>
        );
      })}
    </MapOverlay>
  );
}
