"use client";
// Web onboarding, adapted from the mobile control flow (18 Dec; Ann's prototype
// activation-ab.vercel.app/control; 16 Dec design sync, Jimsy: "follow the mobile thing, the
// builder first", use the web's room to show a bit more, hint at the scoring).
//
//   landing → market → scan → builder → ready → signup → name → comps → ub → roi → heat → /home
//
// /home then opens the paywall straight away, which a new web sign-up can't dismiss
// (bz-signup = "paywall"), and once the trial starts, the Market Radar email alerts.
// Web-specific: no fake OS dialogs (near me = the demo location), Google / Apple / email
// sign-up, existing iPhone users log in with the QR (/login), Stripe on the paywall.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMapCtx, useMapTick } from "@/components/map/MapProvider";
import { useApp } from "@/components/AppState";
import { OppPins } from "@/components/onboarding/OppPins";
import { Where } from "@/components/onboarding/Scan";
import { SignalDot } from "@/components/PinPalette";
import { MapOverlay } from "@/components/map/Overlay";
import { ANCHOR_STYLE, useAnchors } from "@/components/map/anchors";
import { radarLabel } from "@/components/home/RadarPin";
import { GAZETTEER } from "@/lib/places";
import { Listing, OPP, OppType, fullPrice, shortPrice } from "@/lib/fake";
import { compsFor } from "@/lib/comps";
import { billing } from "@/lib/billing";
import { ringBBox, metersPerDegLat, metersPerDegLng } from "@/lib/geo";
import { heatWave, heatWaveEnd } from "@/lib/map/layers";

const STEPS = ["landing", "market", "scan", "builder", "ready", "signup", "name", "comps", "ub", "roi", "heat"] as const;
type Step = (typeof STEPS)[number];
type Tour = "comps" | "ub" | "roi";
/** Wider than the old 420 px panel (16 Dec sync: "make the panel slightly wider, add some more information"). */
const PANEL = 480, PAD = 24;
/** Onboarding cameras stay at or under this zoom, so the base map draws no house numbers (16 Dec sync). */
const MAX_Z = 15.2;

/** The mobile Market Radar builder's ten signals, in its order and with its copy. The two
 *  thresholds follow the web's tags (High ROI from 45%, Underbuilt from 55%: lib/fake.ts). */
type SigK = OppType | "owner";
const SIGNALS: { k: SigK; lb: string; q: string; d: string }[] = [
  { k: "soon", lb: "Expiring soon", q: "listings about to expire?", d: "Unsold listings that expire in the next 14 days" },
  { k: "exp", lb: "Recently expired", q: "recently expired listings?", d: "Listings that expired in the last 14 days without selling" },
  { k: "wd", lb: "Recently withdrawn", q: "recently withdrawn listings?", d: "Listings taken off the market in the last 14 days" },
  { k: "bom", lb: "Back on market", q: "homes back on the market?", d: "Pending sales that fell through and are active again" },
  { k: "stale", lb: "Stale listings", q: "stale listings?", d: "Listings on the market for more than 160 days" },
  { k: "drop", lb: "Price drops", q: "price drops?", d: "Listings that dropped 10% or more in price in the last 14 days" },
  { k: "near", lb: "Nearby activity", q: "activity near your properties?", d: "New listings, price changes, and sales near properties you track" },
  { k: "roi", lb: "High ROI potential", q: "high ROI potential?", d: "Homes where a rebuild returns 45% or more" },
  { k: "ub", lb: "High build potential", q: "high build potential?", d: "Homes with an Underbuilt score of 55% and above" },
  { k: "owner", lb: "Owner contact details", q: "owner contact details?", d: "See who owns a property and how to reach them" },
];
const MIN_PICKS = 5;

const TOUR: Record<Tour, { title: string; body: string }> = {
  comps: { title: "Comps on the go", body: "Get property values backed by market data, so you can make your next call with confidence." },
  ub: { title: "See what could be built", body: "Uncover build potential with zoning insights that reveal what a property could become." },
  roi: { title: "Uncover hidden value", body: "Show clients what a property could return as a resale or a rental." },
};

const panelS = (w = PANEL): React.CSSProperties => ({ position: "fixed", left: PAD, top: PAD, bottom: PAD, width: w, maxWidth: `calc(100vw - ${PAD * 2}px)`, zIndex: 40, display: "flex", flexDirection: "column", gap: 20, padding: "84px 36px 32px", borderRadius: 32, background: "var(--paper)", boxShadow: "0 0 0 .5px rgba(13,12,12,.06),0 24px 60px rgba(30,18,12,.16)", overflowY: "auto", transition: "width .35s cubic-bezier(.2,.8,.2,1)" });
const titleS: React.CSSProperties = { font: "300 36px/1.14 var(--font-sans)", letterSpacing: "-.02em", textWrap: "balance" } as React.CSSProperties;
const bodyS: React.CSSProperties = { font: "400 16px/23px var(--font-sans)", color: "var(--fg-2)", textWrap: "pretty" } as React.CSSProperties;
const smallS: React.CSSProperties = { font: "400 13px/18px var(--font-sans)", color: "var(--fg-2)" };

export default function Onboarding() {
  const router = useRouter();
  const { map, ready, setInset, setHeat, setAreaRings } = useMapCtx();
  const app = useApp();
  const [step, setStep] = useState<Step>("landing");
  const si = STEPS.indexOf(step);
  const go = (s: Step) => setStep(s);
  const back = () => setStep(STEPS[Math.max(0, si - (step === "scan" ? 2 : 1))]);
  const pw = step === "builder" ? 540 : PANEL;

  useEffect(() => { setInset({ left: 0, top: 0, radius: 0 }); }, [setInset]);

  // Opportunities = the first 24 listings, ordered by angle so the radar sweep reveals them clockwise.
  const opps = useMemo(() => {
    const L = app.listings.slice(0, 24), c = app.place.center;
    return L.map(l => ({ l, a: (Math.atan2(l.lng - c[0], l.lat - c[1]) * 180) / Math.PI + 360 }))
      .sort((a, b) => (a.a % 360) - (b.a % 360)).map(x => x.l);
  }, [app.listings, app.place]);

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
  const tourL = (k: Tour): Listing => {
    const want: OppType | null = k === "ub" ? "ub" : k === "roi" ? "roi" : null;
    return (want && opps.find(l => l.opp === want)) || opps[k === "comps" ? 0 : k === "ub" ? 3 : 5] || app.listings[0];
  };
  useEffect(() => {
    if (!map || !ready) return;
    setAreaRings(step === "landing" || step === "market" ? null : app.rings);
    setHeat(step === "heat" ? "roi" : "none");
    if (step === "comps" || step === "ub" || step === "roi") {
      const l = tourL(step);
      // The property sits just right of the panel, with room for its card beside it.
      map.flyTo({ center: [l.lng, l.lat], zoom: MAX_Z + 0.4, offset: [PAD + PANEL + 90 - map.getContainer().clientWidth / 2, 0], duration: 1400 });
    } else fitArea();
  }, [step, ready, app.rings, app.place.id, pw]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // ---- heat map: hexes and pins roll out from the middle of the pins like a wave ----
  const WAVE_MS = 2400;
  const [wave, setWave] = useState<{ c: [number, number]; rmax: number } | null>(null);
  useEffect(() => {
    if (step !== "heat" || !map || !ready) return;
    const pts = opps.map(l => [l.lng, l.lat] as [number, number]);
    const bb = pts.length ? ringBBox([pts]) : null;
    const c: [number, number] = bb ? [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2] : app.place.center;
    heatWave(map, c, 0, 1);
    let raf = 0, t0 = 0;
    const start = setTimeout(() => {
      const b = map.getBounds();
      const kx = metersPerDegLng(c[1]);
      const rmax = b ? Math.max(...[[b.getWest(), b.getNorth()], [b.getEast(), b.getNorth()], [b.getWest(), b.getSouth()], [b.getEast(), b.getSouth()]].map(([x, y]) => Math.hypot((x - c[0]) * kx, (y - c[1]) * metersPerDegLat))) : 4000;
      setWave({ c, rmax });
      const band = rmax * 0.18;
      const tickF = (t: number) => {
        if (!t0) t0 = t;
        const k = Math.min(1, (t - t0) / WAVE_MS);
        heatWave(map, c, k * (rmax + band), band);
        if (k < 1) raf = requestAnimationFrame(tickF); else heatWaveEnd(map);
      };
      raf = requestAnimationFrame(tickF);
    }, 1300);
    return () => { clearTimeout(start); cancelAnimationFrame(raf); heatWaveEnd(map); setWave(null); };
  }, [step, map, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const waveDelay = (l: Listing) => {
    if (!wave) return 0;
    const d = Math.hypot((l.lng - wave.c[0]) * metersPerDegLng(wave.c[1]), (l.lat - wave.c[1]) * metersPerDegLat);
    return Math.round((d / wave.rmax) * WAVE_MS);
  };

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
      billing.set({ status: "none", segment: "new2", trialDay: 0 });
      try {
        sessionStorage.setItem("bz-signup", "paywall");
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
        <div style={{ position: "fixed", left: `calc(50% + ${(PAD + pw) / 2}px)`, top: 20, transform: "translateX(-50%)", zIndex: 45, display: "flex", alignItems: "center", gap: 10, height: 36, padding: "0 6px 0 14px", borderRadius: 9999, background: "var(--paper)", boxShadow: "0 6px 18px rgba(30,18,12,.12)", transition: "left .35s" }}>
          <span style={{ display: "flex", gap: 3 }}>{STEPS.slice(1).map((_, k) => <span key={k} style={{ width: 14, height: 4, borderRadius: 9999, background: k < si - 1 ? "var(--ink)" : k === si - 1 ? "var(--clay)" : "rgba(18,18,18,.12)", transition: "background .3s" }} />)}</span>
          <button onClick={() => finish(true)} className="btn-ghost" title="Demo shortcut: no paywall" style={{ height: 26, padding: "0 10px", font: "400 12px/16px var(--font-sans)", color: "var(--fg-2)" }}>Skip to app</button>
        </div>
      )}

      {step === "landing" && <Landing opps={opps} onNearMe={pickSL} onManual={() => go("market")} />}

      {step === "market" && (
        <Where style={{ ...panelS(), justifyContent: "center", gap: 22 }} title="Where's your market?" body="We'll show you properties within a 1.5 mile radius." onPick={async p => { await app.choosePlace(p); go("scan"); }} />
      )}

      {step === "scan" && <Scan opps={opps} n={rN} counts={counts} area={app.place.name} onNext={() => go("builder")} onBack={back} />}

      {step === "builder" && <Builder opps={opps} all={app.listings} area={app.place.name} ans={ans} setAns={setAns} onDone={() => go("ready")} onBack={back} />}

      {step === "ready" && <>
        <OppPins pulse items={opps} shown={() => true} lit={onTypes} labels />
        <div style={{ ...panelS(), justifyContent: "flex-end" }}>
          <BackBtn onClick={back} />
          <PhotoStack ls={opps.filter(onTypes).slice(0, 3)} />
          <span style={titleS}>Your next opportunity won&apos;t wait</span>
          <span style={bodyS}>Market Radar watches for them and tells you when it&apos;s time to make the call.</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: "8px 14px", borderRadius: 18, background: "rgb(247,244,242)" }}>
            <span style={{ ...smallS, padding: "6px 0 4px" }}>Your radar in {app.place.name}</span>
            {SIGNALS.filter(s => ans[s.k]).map(s => (
              <span key={s.k} style={{ display: "flex", alignItems: "center", gap: 10, height: 36, boxShadow: "inset 0 -1px 0 rgba(13,12,12,.06)" }}>
                <SigIcon k={s.k} size={24} /><span style={{ flex: 1, font: "400 14px/18px var(--font-sans)" }}>{s.lb}</span>
                <span style={{ font: "700 14px/18px var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>{s.k === "owner" ? "All" : opps.filter(l => l.opp === s.k).length}</span>
              </span>
            ))}
          </div>
          <button className="btn-dark" style={{ height: 52 }} onClick={() => go("signup")}>Show me opportunities</button>
        </div>
      </>}

      {step === "signup" && <>
        <OppPins pulse items={opps} shown={() => true} lit={onTypes} labels />
        <SignUp onBack={back} onDone={v => { setVia(v); go("name"); }} />
      </>}

      {step === "name" && <>
        <OppPins items={opps} shown={() => true} lit={onTypes} />
        <NameStep prefill={via === "email" ? null : app.user.name} onBack={back} onDone={() => go("comps")} />
      </>}

      {(step === "comps" || step === "ub" || step === "roi") && <TourStep k={step} l={tourL(step)} onBack={back} onNext={() => go(step === "comps" ? "ub" : step === "ub" ? "roi" : "heat")} />}

      {step === "heat" && <>
        {wave && <OppPins items={opps} shown={() => true} lit={onTypes} delay={waveDelay} />}
        <div style={{ ...panelS(), top: "auto", gap: 16 }}>
          <BackBtn onClick={back} />
          <span style={titleS}>See where the upside is</span>
          <span style={bodyS}>The heat map shades ROI and build potential block by block, so you know where to look first. Switch layers any time from the map.</span>
          <HeatKey />
          <button className="btn-dark" style={{ height: 52, marginTop: 6 }} onClick={() => finish()}>Go to my map<i className="ph-bold ph-arrow-right" /></button>
        </div>
      </>}
    </>
  );
}

// ---------------------------------------------------------------------------
// Landing: "What others see" (plain price pins) → "What Breezy sees" (the signal pins with
// their labels), then a property card cycles through the signals. The mobile's splash and
// v3others / v3see screens, on the real map with a wide panel.
function Landing({ opps, onNearMe, onManual }: { opps: Listing[]; onNearMe: () => void; onManual: () => void }) {
  const [mode, setMode] = useState<"others" | "breezy">("others");
  const [auto, setAuto] = useState(true);
  const [ci, setCi] = useState(-1);
  const [busy, setBusy] = useState(false);
  const show = opps.slice(0, 16);
  const cycle = show.slice(0, 8);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setMode("breezy"), 2600);
    return () => clearTimeout(t);
  }, [auto]);
  useEffect(() => {
    if (mode !== "breezy" || !cycle.length) { setCi(-1); return; }
    let i = 0;
    const first = setTimeout(() => setCi(0), 1600);
    const id = setInterval(() => { i = (i + 1) % cycle.length; setCi(i); }, 3200);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [mode, cycle.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const sel = ci >= 0 ? cycle[ci] : null;
  const seg = (m: "others" | "breezy", lb: string) => (
    <button onClick={() => { setAuto(false); setMode(m); }} style={{ height: 32, padding: "0 14px", border: "none", borderRadius: 9999, cursor: "pointer", font: "700 13px/16px var(--font-sans)", background: mode === m ? "var(--ink)" : "transparent", color: mode === m ? "var(--paper)" : "var(--fg-2)", transition: "background .25s, color .25s" }}>{lb}</button>
  );
  return <>
    {mode === "others" ? <PricePills items={show} /> : <OppPins pulse items={show} shown={() => true} labels selId={sel?.id} lit={l => !sel || l.id === sel.id || true} />}
    {sel && <PropCard key={sel.id} l={sel} />}
    <div style={{ position: "fixed", left: `calc(50% + ${(PAD + PANEL) / 2}px)`, top: 22, transform: "translateX(-50%)", zIndex: 45, display: "flex", gap: 2, padding: 3, borderRadius: 9999, background: "var(--paper)", boxShadow: "0 6px 18px rgba(30,18,12,.12)" }}>
      {seg("others", "What others see")}{seg("breezy", "What Breezy sees")}
    </div>
    <div style={{ ...panelS(), gap: 18, padding: 36 }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ width: 82, height: 28, background: "var(--ink)", WebkitMask: "url(/brand/splash-wordmark.svg) left center/contain no-repeat", mask: "url(/brand/splash-wordmark.svg) left center/contain no-repeat" }} />
        <a href="/login" className="btn-soft" style={{ height: 36, padding: "0 16px", fontSize: 14, textDecoration: "none" }}>Log in</a>
      </span>
      <span style={{ flex: 1 }} />
      <PhotoStack ls={opps.slice(0, 3)} />
      <span style={{ ...titleS, fontSize: 42 }}>Your next deal lives here</span>
      <span style={bodyS}>Get property insights to spot potential and move on the right opportunities faster.</span>
      <button className="btn-dark" style={{ height: 52 }} onClick={() => { setBusy(true); setTimeout(onNearMe, 700); }}>
        {busy ? <span style={{ width: 16, height: 16, borderRadius: 9999, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#fff", animation: "spin .8s linear infinite" }} /> : <i className="ph-bold ph-navigation-arrow" />}
        {busy ? "Finding you…" : "Find opportunities near me"}
      </button>
      <button className="btn-soft" style={{ height: 52 }} onClick={onManual}>Enter my market instead</button>
      <span style={{ ...smallS, textAlign: "center" }}>Already use Breezy on your iPhone? <a href="/login" style={{ color: "var(--ink)", fontWeight: 700, textDecoration: "none" }}>Log in with a QR code</a></span>
    </div>
  </>;
}

/** "What others see": the same homes as plain white price pills, no signal. */
function PricePills({ items }: { items: Listing[] }) {
  const { map } = useMapCtx();
  const anchor = useAnchors();
  if (!map) return null;
  return (
    <MapOverlay>
      {items.map((l, i) => (
        <div key={l.id} ref={anchor(l.id, [l.lng, l.lat])} style={{ ...ANCHOR_STYLE, zIndex: 20 }}>
          <span style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%,-50%)", height: 26, padding: "0 10px", display: "flex", alignItems: "center", borderRadius: 9999, background: "#fff", boxShadow: "0 2px 8px rgba(30,18,12,.16)", font: "700 12px/26px var(--font-sans)", whiteSpace: "nowrap", animation: `fadeIn .35s ease ${i * 40}ms backwards` }}>{shortPrice(l.price)}</span>
        </div>
      ))}
    </MapOverlay>
  );
}

/** The landing's cycling card, beside its pin: what Breezy saw, plus a hint of the scoring. */
function PropCard({ l }: { l: Listing }) {
  const { map } = useMapCtx();
  const tick = useMapTick();
  void tick;
  if (!map) return null;
  const p = map.project([l.lng, l.lat]);
  const c = map.getContainer(), W = 340, H = 150;
  // Beside the pin, on the side with room, never under the panel or off the screen.
  const right = p.x + 34 + W <= c.clientWidth - 16;
  const x = Math.max(PAD + PANEL + 16, right ? p.x + 34 : p.x - 34 - W);
  const y = Math.min(Math.max(p.y - 20 - H / 2, 76), c.clientHeight - H - 16);
  return (
    <MapOverlay>
      <div style={{ position: "absolute", left: x, top: y, width: W, pointerEvents: "none" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 12, borderRadius: 20, background: "var(--paper)", boxShadow: "0 18px 40px rgba(30,18,12,.2)", animation: "hvPop .3s ease both" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <span style={{ flex: "none", width: 64, height: 64, borderRadius: 12, background: `url(${l.photos[0]}) center/cover` }} />
          <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ font: "700 14px/19px var(--font-sans)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.addr}</span>
            <span style={{ font: "700 15px/20px var(--font-sans)" }}>{fullPrice(l.price)} <span style={{ fontWeight: 400, fontSize: 12, color: "var(--fg-2)" }}>/ ${Math.round(l.price / Math.max(1, l.sqft)).toLocaleString()} per ft²</span></span>
            <span style={{ alignSelf: "flex-start", marginTop: 2, display: "flex", alignItems: "center", gap: 6, height: 26, padding: "0 10px 0 4px", borderRadius: 9999, boxShadow: "inset 0 0 0 1px rgba(13,12,12,.14)", font: "400 12px/26px var(--font-sans)" }}><SignalDot type={l.opp} size={18} icon={10} />{radarLabel(l)}</span>
          </span>
        </div>
        <Teaser l={l} />
      </div>
      </div>
    </MapOverlay>
  );
}

/** A hint of the scoring (16 Dec sync, Jimsy: "there's an estimate here, here's some scoring";
 *  not the full property detail). */
function Teaser({ l, owner }: { l: Listing; owner?: boolean }) {
  const cells: [string, string, string?][] = owner
    ? [["Phone", "(310) 555-0142"], ["Email", "owner@mail.com"], ["Mailing", "1209 Lakeshore Ave"]]
    : [["Estimate", shortPrice(l.qe.value)], ["ROI", `${l.roi}%`, "rgb(70,155,112)"], ["Underbuilt", `${l.ub}%`, "rgb(147,89,75)"]];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
      {cells.map(([lb, v, c]) => (
        <span key={lb} style={{ display: "flex", flexDirection: "column", gap: 1, padding: "8px 10px", borderRadius: 12, background: "rgb(247,244,242)" }}>
          <span style={{ font: "400 11px/14px var(--font-sans)", color: "var(--fg-2)" }}>{lb}</span>
          <span style={{ font: "700 15px/19px var(--font-sans)", color: c || "var(--ink)", filter: owner ? "blur(5px)" : undefined, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v}</span>
        </span>
      ))}
    </div>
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
  const LINES = ["Scanning listings…", "Checking zoning…", "Matching recent sales…", "Finding owners…"];
  useEffect(() => { if (done) return; const id = setInterval(() => setLine(i => (i + 1) % LINES.length), 900); return () => clearInterval(id); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    <RadarSweep active={!done} />
    <OppPins pulse items={opps} shown={(_, i) => i < n} labels={done} />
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
        <span style={{ ...titleS, animation: "riseIn .4s ease both" }}>{opps.length} opportunities in {area}</span>
        <span style={bodyS}>Personalize your Market Radar to find the best opportunities in your neighborhood.</span>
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
// The Market Radar builder: one card per signal (the mobile's ten), Add to radar / Not now,
// "n of 10 added · Add at least 5", Add everything. Wider than mobile, each card shows a real
// home from the scan with a hint of its scoring, and the map lights that signal's pins.
function Builder({ opps, all, area, ans, setAns, onDone, onBack }: { opps: Listing[]; all: Listing[]; area: string; ans: Partial<Record<SigK, boolean>>; setAns: React.Dispatch<React.SetStateAction<Partial<Record<SigK, boolean>>>>; onDone: () => void; onBack: () => void }) {
  const [i, setI] = useState(0);
  const [swipe, setSwipe] = useState<"L" | "R" | null>(null);
  const [building, setBuilding] = useState(false);
  const s = SIGNALS[Math.min(i, SIGNALS.length - 1)];
  const added = SIGNALS.filter(x => ans[x.k]).length;
  const ex = s.k === "owner" ? opps[2] || all[0] : opps.find(l => l.opp === s.k) || all.find(l => l.opp === s.k) || null;
  const nOf = (k: SigK) => k === "owner" ? all.length : all.filter(l => l.opp === k).length;
  const pins = ex && !opps.some(l => l.id === ex.id) ? [...opps, ex] : opps;
  const build = () => { setBuilding(true); setTimeout(onDone, 1900); };
  const answer = (yes: boolean) => {
    if (swipe || building || i >= SIGNALS.length) return;
    setSwipe(yes ? "R" : "L");
    setTimeout(() => {
      setAns(a => ({ ...a, [s.k]: yes })); setSwipe(null);
      if (i + 1 >= SIGNALS.length) { setI(SIGNALS.length); build(); } else setI(i + 1);
    }, 260);
  };
  const addAll = () => { const a: Partial<Record<SigK, boolean>> = {}; SIGNALS.forEach(x => { a[x.k] = true; }); setAns(a); setI(SIGNALS.length); build(); };
  const ref = useRef(answer); ref.current = answer;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") ref.current(true); else if (e.key === "ArrowLeft") ref.current(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return <>
    <OppPins pulse items={pins} shown={() => true} labels={!building}
      lit={l => building ? !!ans[l.opp] || added === 0 : s.k === "owner" || l.opp === s.k} selId={building ? null : ex?.id} />
    <div style={{ ...panelS(540), gap: 16 }}>
      <BackBtn onClick={onBack} />
      {building ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
          <img src="/iso/radar.gif" alt="" style={{ width: 160, height: 160 }} />
          <span style={{ ...titleS, fontSize: 28 }}>Personalizing your Market Radar…</span>
          <span style={bodyS}>{added} of {SIGNALS.length} signals on in {area}</span>
        </div>
      ) : <>
        <span style={{ font: "700 13px/16px var(--font-sans)", color: "var(--clay-dark)" }}>Personalize your Market Radar</span>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ flex: 1, height: 6, borderRadius: 9999, background: "rgba(18,18,18,.08)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${Math.min(1, added / MIN_PICKS) * 100}%`, background: added >= MIN_PICKS ? "rgb(49,140,96)" : "var(--clay)", transition: "width .3s" }} /></span>
          <span style={{ font: "700 13px/18px var(--font-sans)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{added} of {SIGNALS.length} added</span>
        </div>
        <span style={{ marginTop: -8, ...smallS }}>{added >= MIN_PICKS ? "That's enough to build your radar. Keep going or finish now." : `Add at least ${MIN_PICKS}`}</span>

        <div key={i} style={{ display: "flex", flexDirection: "column", gap: 14, padding: 20, borderRadius: 24, background: "#fff", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.06),0 12px 30px rgba(30,18,12,.1)", animation: swipe ? `cardSwipe${swipe} .26s ease-in both` : "riseIn .3s ease backwards" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <SigIcon k={s.k} size={36} />
            <span style={{ flex: 1, font: "700 15px/20px var(--font-sans)" }}>{s.lb}</span>
            <span style={{ ...smallS, whiteSpace: "nowrap" }}>{s.k === "owner" ? "Every home" : `${nOf(s.k)} in ${area} now`}</span>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ font: "400 16px/22px var(--font-sans)", color: "var(--fg-2)" }}>Are you interested in</span>
            <span style={{ font: "300 30px/36px var(--font-sans)", letterSpacing: "-.02em", textWrap: "balance" } as React.CSSProperties}>{s.q}</span>
          </span>
          <span style={{ font: "400 15px/21px var(--font-sans)", color: "rgb(48,42,40)" }}>{s.d}</span>
          {ex && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 10, borderRadius: 18, background: "rgb(250,248,247)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.06)" }}>
              <div style={{ display: "flex", gap: 12 }}>
                <span style={{ flex: "none", width: 112, height: 80, borderRadius: 12, background: `url(${ex.photos[0]}) center/cover` }} />
                <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ font: "700 14px/19px var(--font-sans)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ex.addr}</span>
                  <span style={{ font: "700 15px/20px var(--font-sans)" }}>{fullPrice(ex.price)} <span style={{ fontWeight: 400, fontSize: 12, color: "var(--fg-2)" }}>· {ex.beds} bd · {ex.baths} ba · {ex.sqft.toLocaleString()} ft²</span></span>
                  <span style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 6, height: 26, padding: "0 10px 0 4px", borderRadius: 9999, background: "#fff", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.12)", font: "400 12px/26px var(--font-sans)", whiteSpace: "nowrap" }}>
                    {s.k === "owner" ? <><SigIcon k="owner" size={18} />Owner · {ex.owner.name}</> : <><SignalDot type={ex.opp} size={18} icon={10} />{radarLabel(ex)}</>}
                  </span>
                </span>
              </div>
              <Teaser l={ex} owner={s.k === "owner"} />
              <span style={{ ...smallS, fontSize: 12 }}>{s.k === "owner" ? "Unlock any owner's phone, email and mailing address." : "From your scan, lit on the map"}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <button onClick={() => answer(false)} title="Not now (←)" style={{ width: 56, height: 56, border: "none", borderRadius: 9999, background: "#fff", boxShadow: "0 0 0 1px rgba(13,12,12,.1),0 6px 16px rgba(30,18,12,.12)", cursor: "pointer", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}><i className="ph-bold ph-x" /></button>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 132 }}><span style={{ font: "700 13px/16px var(--font-sans)" }}>Add to radar?</span><span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--fg-3)" }}>← Not now · Add →</span></span>
          <button onClick={() => answer(true)} title="Add to radar (→)" style={{ width: 56, height: 56, border: "none", borderRadius: 9999, background: "rgb(49,140,96)", color: "#fff", cursor: "pointer", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}><i className="ph-bold ph-check" /></button>
        </div>
        <span style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 8 }}>
          {added >= MIN_PICKS && <button className="btn-soft" style={{ flex: 1, height: 48 }} onClick={build}>Done</button>}
          <button className="btn-dark" style={{ flex: 1, height: 48 }} onClick={addAll}>Add everything</button>
        </div>
      </>}
    </div>
  </>;
}

// ---------------------------------------------------------------------------
// Sign up: Google, Apple or email (a 6-digit code, no password). Existing iPhone users log in
// with the QR (/login). Mobile: "Find your next deal · Create your free account".
function SignUp({ onBack, onDone }: { onBack: () => void; onDone: (via: "google" | "apple" | "email") => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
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
        <span style={titleS}>Find your next deal</span>
        <span style={bodyS}>Create your free account and start making moves in your market.</span>
        <button onClick={() => go("google")} className="btn-soft" style={{ height: 52, background: "#fff", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.16)", marginTop: 8 }}>{busy === "google" ? spin : <GoogleG />}Continue with Google</button>
        <button onClick={() => go("apple")} className="btn-dark" style={{ height: 52 }}>{busy === "apple" ? spin : <i className="ph-fill ph-apple-logo" style={{ fontSize: 18 }} />}Continue with Apple</button>
        <span style={{ display: "flex", alignItems: "center", gap: 12, ...smallS }}><span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />or<span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} /></span>
        <form onSubmit={e => { e.preventDefault(); if (ok) setSent(true); }} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" aria-label="Email" style={input} />
          <button type="submit" className="btn-soft" disabled={!ok} style={{ height: 52, opacity: ok ? 1 : .55 }}>Sign up with email</button>
        </form>
      </> : <>
        <span style={titleS}>Check your email</span>
        <span style={bodyS}>Enter the 6-digit code we sent to <b style={{ color: "var(--ink)" }}>{email}</b>.</span>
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
      <span style={titleS}>What&apos;s your name?</span>
      <span style={bodyS}>So clients and owners know who&apos;s getting in touch.</span>
      {field("First name", first, setFirst, true)}
      {field("Last name", last, setLast)}
      <button type="submit" className="btn-dark" disabled={!first.trim()} style={{ height: 52, marginTop: 6, opacity: first.trim() ? 1 : .5 }}>Confirm</button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// The freebie tour (mobile: Comps on the go / See what could be built / Uncover hidden value).
// Web shows the detail on the card straight away (no "Learn more" flip: 16 Dec sync, Jimsy:
// "no one will press that button").
function TourStep({ k, l, onBack, onNext }: { k: Tour; l: Listing; onBack: () => void; onNext: () => void }) {
  const { map } = useMapCtx();
  const tick = useMapTick();
  void tick;
  const T = TOUR[k], i = ["comps", "ub", "roi"].indexOf(k);
  const p = map ? map.project([l.lng, l.lat]) : { x: 0, y: 0 };
  const cs = useMemo(() => k === "comps" ? compsFor(l) : null, [k, l]);
  const byRight = Math.round(l.sqft / Math.max(0.05, 1 - l.ub / 100));
  const profit = (l.price * l.roi) / 100;
  return <>
    <div style={{ ...panelS(), top: "auto", gap: 14 }}>
      <BackBtn onClick={onBack} />
      <div style={{ display: "flex", gap: 5 }}>{[0, 1, 2].map(d => <span key={d} style={{ height: 4, width: d === i ? 22 : 16, borderRadius: 9999, background: d === i ? "var(--clay-dark)" : "rgba(147,89,75,.25)" }} />)}</div>
      <FreebieArt k={k} />
      <span style={titleS}>{T.title}</span>
      <span style={bodyS}>{T.body}</span>
      <button className="btn-dark" style={{ height: 52, marginTop: 6 }} onClick={onNext}>Next<i className="ph-bold ph-arrow-right" /></button>
    </div>
    <OppPins items={[l]} shown={() => true} />
    <MapOverlay>
      {/* Vertically centred on the pin, kept inside the screen (the card is up to ~500 px tall). */}
      <div style={{ position: "absolute", left: p.x + 40, top: Math.min(Math.max(p.y - 250, 76), (map ? map.getContainer().clientHeight : 900) - 516), width: 380, pointerEvents: "auto" }}>
      <div key={k} style={{ display: "flex", flexDirection: "column", gap: 12, padding: 12, borderRadius: 24, background: "var(--paper)", boxShadow: "0 24px 60px rgba(30,18,12,.22)", animation: "riseIn .5s cubic-bezier(.2,.8,.2,1) .5s both" }}>
        <div style={{ position: "relative", height: 170, borderRadius: 16, background: `url(${l.photos[0]}) center/cover` }} />
        <span style={{ padding: "0 4px", display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ font: "700 15px/20px var(--font-sans)" }}>{l.addr}</span>
          <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--fg-2)" }}>{fullPrice(l.price)} · {l.beds} bd · {l.baths} ba · {l.sqft.toLocaleString()} ft² · built {l.built}</span>
        </span>
        {k === "comps" && cs && <>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "12px 10px", borderRadius: 14, background: "rgb(232,243,237)" }}>
            <span style={{ font: "700 24px/30px var(--font-sans)", color: "rgb(52,128,90)" }}>{fullPrice(l.qe.value)}</span>
            <span style={smallS}>Market value estimate based on the strongest comps</span>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Chip c="rgb(147,89,75)">{cs.sold.length} sold</Chip><Chip c="rgb(70,155,112)">{cs.active.length} active</Chip>
          </div>
          {cs.sold.slice(0, 3).map(c => (
            <span key={c.i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 4px" }}>
              <span style={{ flex: "none", width: 36, height: 28, borderRadius: 6, background: `url(${c.photo}) center/cover` }} />
              <span style={{ flex: 1, minWidth: 0, font: "400 13px/17px var(--font-sans)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.addr}</span>
              <span style={{ font: "700 13px/17px var(--font-sans)" }}>{shortPrice(c.price)}</span>
              <span style={{ height: 22, padding: "0 8px", borderRadius: 9999, background: "rgb(244,238,250)", font: "700 11px/22px var(--font-sans)", color: "rgb(105,76,113)" }}>✦ {c.score}%</span>
            </span>
          ))}
        </>}
        {k === "ub" && <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 14px", borderRadius: 14, background: "rgb(247,240,236)" }}>
            <span style={{ display: "flex", flexDirection: "column" }}><span style={{ font: "700 20px/26px var(--font-sans)", color: "rgb(147,89,75)" }}>{l.sqft.toLocaleString()} → {byRight.toLocaleString()} ft²</span><span style={smallS}>Room to grow</span></span>
            <span style={{ font: "700 22px/1 var(--font-sans)" }}>{l.ub}%</span>
          </div>
          {[["Existing home", l.sqft], ["Addition & remodel", Math.round((l.sqft + byRight) / 2)], ["Teardown & rebuild", byRight]].map(([lb, v]) => (
            <Row key={String(lb)} lb={String(lb)} v={`${Number(v).toLocaleString()} ft²`} />
          ))}
        </>}
        {k === "roi" && <>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "12px 10px", borderRadius: 14, background: "rgb(232,243,237)" }}>
            <span style={{ font: "700 24px/30px var(--font-sans)", color: "rgb(52,128,90)" }}>{fullPrice(profit)}</span>
            <span style={smallS}>{l.roi}% return over 16 months</span>
          </div>
          <Row lb="Buy · estimated purchase price" v={shortPrice(l.price)} />
          <Row lb="Improve · build cost" v={shortPrice(l.price * 0.6)} />
          <Row lb="Sell · after-build value" v={shortPrice(l.price * 1.6 + profit)} />
        </>}
      </div>
      </div>
    </MapOverlay>
  </>;
}

const Chip = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ height: 24, padding: "0 10px", borderRadius: 9999, background: c, color: "#fff", font: "700 12px/24px var(--font-sans)" }}>{children}</span>;
const Row = ({ lb, v }: { lb: string; v: string }) => (
  <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderRadius: 10, background: "rgb(247,243,241)" }}>
    <span style={{ font: "400 13px/18px var(--font-sans)" }}>{lb}</span><span style={{ font: "400 17px/1.2 var(--font-sans)" }}>{v}</span>
  </span>
);

// ---------------------------------------------------------------------------

function BackBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} type="button" aria-label="Back" style={{ position: "absolute", left: 28, top: 28, width: 40, height: 40, border: "none", borderRadius: 9999, background: "rgb(244,241,240)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}><i className="ph-bold ph-arrow-left" /></button>;
}

/** A signal's round icon; owner contact details (not a map signal) gets the ink address book. */
function SigIcon({ k, size }: { k: SigK; size: number }) {
  if (k === "owner") return <span style={{ flex: "none", width: size, height: size, borderRadius: 9999, background: "linear-gradient(180deg,#5b5553,#2a2625)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 0 0 1px rgba(18,18,18,.24)" }}><i className="ph-fill ph-address-book" style={{ fontSize: size * 0.52 }} /></span>;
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

function HeatKey() {
  const C = ["rgb(160,176,190)", "rgb(214,214,210)", "rgb(232,206,190)", "rgb(206,150,128)", "rgb(160,96,80)"];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ display: "flex", height: 10, borderRadius: 9999, overflow: "hidden" }}>{C.map(c => <span key={c} style={{ flex: 1, background: c }} />)}</span>
      <span style={{ display: "flex", justifyContent: "space-between", ...smallS, fontSize: 12 }}><span>Lower ROI</span><span>Higher ROI</span></span>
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

// Tour art above the heading: AI comps star (canvas sparkle.gif), the Underbuilt isometric
// render, the ROI graduated meter (V5 canvas gauge).
function FreebieArt({ k }: { k: Tour }) {
  const box: React.CSSProperties = { flex: "none", height: 120, display: "flex", alignItems: "center", justifyContent: "flex-start", animation: "fadeIn .4s ease backwards" };
  if (k === "comps") return <div key={k} style={box}><img src="/iso/sparkle.gif" alt="" style={{ width: 120, height: 120, margin: "0 0 0 -22px" }} /></div>;
  if (k === "ub") return <div key={k} style={box}><img src="/iso/build.png" alt="" style={{ height: 120, margin: "0 0 0 -10px", mixBlendMode: "multiply", animation: "isoFloat .6s cubic-bezier(.2,.8,.2,1) backwards" }} /></div>;
  const A = [[46, 126, 187], [124, 175, 209], [173, 209, 227], [247, 236, 178], [249, 203, 110], [240, 146, 78], [233, 86, 58], [206, 25, 25]], n = 19;
  const at = (t: number) => { const x = t * (A.length - 1), i = Math.min(A.length - 2, Math.floor(x)), f = x - i, a = A[i], b = A[i + 1]; return `rgb(${a.map((v, q) => Math.round(v + (b[q] - v) * f)).join(",")})`; };
  return (
    <div key={k} style={box}>
      <div style={{ position: "relative", width: 118, height: 64, transform: "scale(1.5)", transformOrigin: "0 50%" }}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} style={{ position: "absolute", left: "50%", top: 6, width: 5, height: 13, borderRadius: 2.5, transformOrigin: "50% 52px", transform: `translateX(-50%) rotate(${(-90 + i * (180 / (n - 1))).toFixed(2)}deg)`, animation: `segLight .14s linear ${(0.5 + i * 0.058).toFixed(3)}s both`, background: at(i / (n - 1)) }} />
        ))}
        <span style={{ position: "absolute", left: "50%", top: 14, width: 7, height: 44, transformOrigin: "50% 44px", transform: "translateX(-50%) rotate(52deg)", animation: "needleSwing 1.15s cubic-bezier(.2,.8,.2,1) .5s both", background: "linear-gradient(180deg,rgb(233,86,58),rgb(226,71,45))", clipPath: "polygon(43% 0,57% 0,100% 100%,0 100%)" }} />
      </div>
    </div>
  );
}
