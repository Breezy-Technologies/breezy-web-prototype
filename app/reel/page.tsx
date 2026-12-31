"use client";
// The shot list for the Nimbus / Inman sizzle reel (21 Dec; Jenell's brief of 17–18 Dec and her
// storyboard for Alvin). Every link turns on recording mode (lib/reel.ts) for that browser tab and
// starts the take already staged. Not part of the product: it's the recording crew's page.
import { HERO, REEL_BUYER, REEL_COMPS } from "@/lib/reel";

type Shot = { n: string; title: string; href: string; steps: string[] };

const SHOTS: Shot[] = [
  { n: "01", title: "Listings become opportunities (the landing)", href: "/onboarding?reel=1", steps: ["It opens on \"Welcome to Breezy\": the house over the map goes from overlooked to room to build to real profit, then lands and the plain price pins come out (about 5 seconds).", "Don't press anything: about 3 seconds later the price pills sink, the signal pins lift out of the same spots, the ROI heat comes up and the home in the panel fills in.", "Click a pin to show its home. For another pass, open the take again in a new tab."] },
  { n: "02", title: "Market Radar: pick the market, the radar scans, pins pop in", href: "/onboarding?reel=1&step=market", steps: ["Pick the Silver Lake chip (or type Echo Park): a 20 mile market.", "The radar sweeps and the signal pins pop in while the read-out counts the opportunities by signal.", "Retake straight on the scan: /onboarding?reel=1&step=scan"] },
  { n: "03", title: "Opportunity cards: swipe to build the radar", href: "/onboarding?reel=1&step=builder", steps: ["Drag each card left (not now) or right (add), or use the buttons; its home lights on the map.", "Eight signals, as in the brief: Recently expired, Recently withdrawn, Back on market, Stale (160+ days), Price drops, High ROI, High build potential, Owner contact details.", "Once the radar is built, \"Your next opportunity won't wait\" ends the take."] },
  { n: "04", title: "Pin to property, with movement on the map", href: "/home?reel=1", steps: [`Find ${HERO.owner.mail.split(",")[0]}: the green High ROI pin west of Echo Park Lake, also the first card in For you.`, "Zoom in and out a little, hover it (the preview card), then click it: the lot lifts and the panel opens."] },
  { n: "05", title: "Heat map: from the neighborhood down to the parcels", href: "/home?reel=1&heat=roi", steps: ["ROI heat is on. Start wide on the warm (clay) hexes.", "Zoom in slowly past zoom 16: the hexes hand over to parcels, each with its own score.", "Layers (bottom right) switches to Underbuilt for a second pass."] },
  { n: "06", title: "Comps being run, one or two excluded", href: "/home?reel=1&open=hero", steps: ["Get comps on the quick estimate, Confirm the subject, Get AI comps.", `It checks nearby sales, then lands on ${REEL_COMPS.sold + REEL_COMPS.active} comps (${REEL_COMPS.sold} sold, ${REEL_COMPS.active} active).`, "Switch one or two Included toggles off: the estimate updates."] },
  { n: "07", title: "Underbuilt report being run", href: "/home?reel=1&open=hero", steps: [`Click the Max build tile (${HERO.ub}% Underbuilt).`, "The report writes itself in: build potential, the buildable area on the lot map, the zoning rules.", "Use a fresh tab for each retake: a report that has run reopens whole."] },
  { n: "08", title: "ROI report being run", href: "/home?reel=1&open=hero", steps: [`Click the Profit potential tile (${HERO.roi}% ROI).`, "The gauge and the build sizes write in; scroll down through the ledger."] },
  { n: "09", title: "Owner contact behind the pin", href: "/home?reel=1&open=hero", steps: [`Contact owner: the panel scrolls to ${HERO.owner.name} and writes in ${HERO.owner.phone}, the email and the mailing address.`, "Demo details only: nothing real is on screen."] },
  { n: "10", title: "Setting up a buyer alert, ending on new matches", href: "/home?reel=1", steps: [`Create, Buyer search, For a buyer, pick ${REEL_BUYER.name} (Dana Smith is in the contacts too), Continue.`, `Type ${REEL_BUYER.area} and pick it: the criteria (${REEL_BUYER.beds}+ beds, ${REEL_BUYER.ptype.toLowerCase()}, up to $${REEL_BUYER.maxPrice / 1e6}M) are set and Save search opens.`, `Save: about 3 s later "New matches for ${REEL_BUYER.name}" slides in. Click it to open the first match.`] },
  { n: "11", title: "Paywall: start the free trial, or buy reports", href: "/home?reel=1&plan=new", steps: ["Plays as a new user: Home opens the Agents Pro paywall, which can't be closed (a click outside pulses Start 14-day free trial).", "Show the plans (Yearly / Monthly), then \"Buy reports instead\": Reports (1 or 5, each unlocks Build potential and ROI) or Contacts, a one-time purchase with Stripe; Back to Agents Pro.", "Start 14-day free trial (or buy) to get in. Nothing is charged or saved."] },
  { n: "12", title: "Out of reports: buy more where you need them", href: "/home?reel=1&plan=out&open=hero", steps: ["Plays as Agents Pro with this month's 5 reports used: the hero home's Max build and Profit potential show a lock.", "Click Max build: the buy-reports options (1 report or a 5-pack) open over the map.", "Buy: the report opens straight away and writes itself in."] },
];

export default function Reel() {
  return (
    <main style={{ position: "fixed", inset: 0, overflowY: "auto", background: "var(--paper)", zIndex: 50 }}>
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "56px 32px 80px", display: "flex", flexDirection: "column", gap: 28 }}>
        <header style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ font: "700 12px/16px var(--font-sans)", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--clay-dark)" }}>Recording mode</span>
          <h1 style={{ margin: 0, font: "300 38px/44px var(--font-sans)", letterSpacing: "-.02em" }}>Sizzle reel shot list</h1>
          <p style={{ margin: 0, font: "400 16px/24px var(--font-sans)", color: "var(--fg-2)" }}>
            One agent&rsquo;s day in Silver Lake / Echo Park. Each link opens in recording mode: Unlimited plan, no paywall, guides,
            promos or prototype tools, and one hero home ({HERO.owner.mail.split(",")[0]}: {HERO.ub}% Underbuilt, {HERO.roi}% ROI,
            owner {HERO.owner.name} {HERO.owner.phone}). Open each take in a new tab so it starts fresh.
          </p>
          <p style={{ margin: 0, font: "400 14px/21px var(--font-sans)", color: "var(--fg-2)" }}>
            Record at a 1920 × 1080 browser window on a Retina Mac (4K out), full screen, clean browser profile, Do Not Disturb on.
            Any page opened without <code>?reel=1</code> is the normal prototype, Dev menu included.
          </p>
        </header>
        {SHOTS.map(s => (
          <section key={s.n} style={{ display: "flex", gap: 20, padding: 20, borderRadius: 20, background: "#fff", boxShadow: "0 0 0 .5px rgba(13,12,12,.08),0 6px 20px rgba(30,18,12,.06)" }}>
            <span style={{ flex: "none", font: "300 28px/32px var(--font-sans)", color: "var(--clay)" }}>{s.n}</span>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ font: "700 17px/22px var(--font-sans)" }}>{s.title}</span>
              <ol style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4, font: "400 14px/20px var(--font-sans)", color: "var(--fg-2)" }}>
                {s.steps.map((t, i) => <li key={i}>{t}</li>)}
              </ol>
            </div>
            <a href={s.href} target="_blank" rel="noreferrer" className="btn-soft"
              style={{ flex: "none", alignSelf: "center", display: "flex", alignItems: "center", gap: 6, height: 40, padding: "0 16px", borderRadius: 9999, background: "var(--ink)", color: "var(--paper)", font: "700 14px/18px var(--font-sans)", textDecoration: "none" }}>
              Open take <i className="ph-bold ph-arrow-up-right" />
            </a>
          </section>
        ))}
      </div>
    </main>
  );
}
