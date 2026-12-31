# Onboarding: mobile → web (plan)

Branch `claude/zen-bardeen-7bwxtz`, kept off `main` until reviewed.

**Source:** Ann's mobile prototype, https://activation-ab.vercel.app/control ("Control: sign up and login flows, with free trial / paywall"; shared in #design 12 Nov, latest wizard update 2 Dec). Ann and Christian said on 17 Dec (#qa-dev) that they are reworking the landing and onboarding after the 16 Dec feedback, so re-check the prototype before signing anything off.

## The mobile flow (control)

| # | Mobile step (`step` in her code) | What it shows |
|---|---|---|
| 1 | `splash` → `v3others` / `v3see` | Landing over the map: "What others see" (plain price pins), then "What Breezy sees" (signal pins with labels, cycling property cards). "Your next deal lives here", **Find opportunities near me** / Manually enter instead, Log in top right. |
| 2 | `perm` | iOS location prompt ("used only to verify market availability during sign-up"). Denied → `market`: "Welcome to Breezy · Where's your market? · 1.5 mile radius". Not covered → `marketErr`. |
| 3 | `scan` → `radar` | "Checking zoning…", then the area's signal pins and "32 opportunities in Silver Lake", **Personalize your Market Radar**. |
| 4 | `radarBuild` | The Market Radar builder: one card per signal (10: Expiring soon, Recently expired, Recently withdrawn, Back on market, Stale listings, Price drops, Nearby activity, High ROI potential, High build potential, Owner contact details). "Are you interested in …?" ✓ Add to radar / ✕ Not now, "n of 10 added · Add at least 5", **Add everything**. Then "Personalizing your Market Radar…". |
| 5 | `radarMap` | "Your next opportunity won't wait · Market Radar watches for them…", **Show me opportunities**. |
| 6 | `signup` (`suEmail`, `suCode`) | Sheet over the map: "Find your next deal · Create your free account", Google / Apple / email + code, Already have an account? |
| 7 | `name` | "What's your name?" First / Last, Confirm. |
| 8 | `home` | Home with the radar feed filling in; "Your Market Radar is set up · Turn on notifications…" → iOS notification prompt. |
| 9–11 | `plan` (freebie tour) | Three cards over the map: **Comps on the go** (estimate + sold / active / pending / expired), **See what could be built** (84% Underbuilt, 1,374 → 8,589 ft²), **Uncover hidden value** (ROI $1.56M). Next. |
| 12 | `trial` | "Try Agents Pro for free": Account created → Today → in 13 days (reminder) → in 14 days (trial ends). Continue. |
| 13 | `pay` | Paywall sheet: features with iso icons and allowances, Yearly $384 (save 28%) / Monthly $39, Start 14-day free trial, Restore purchase / Redeem promo code → App Store → Home unlocked. (Her Settings panel flips Locked / Free trial: declining leaves a locked app.) |

## Web today (`/onboarding`)

`where → radar → comps → ub → roi → heat → signup → cards`: the freebies come **before** sign-up, the signal picks (swipe cards) come **after** it, and there's no name, notification, trial or paywall step.

## Proposed web flow (same order as mobile)

| # | Web step | From mobile | Web decision |
|---|---|---|---|
| 1 | **Landing** | splash / v3others / v3see | The floating left panel over the live shared map (the `/login` layout), "What others see → What Breezy sees" played on the real map pins. Log in → `/login` (QR, since iPhone users are the main audience). |
| 2 | **Market** | perm / market / marketErr | No fake OS dialog. **Find opportunities near me** uses `DEMO_LOCATION` (Silver Lake; `USE_BROWSER_LOCATION` for real geolocation); "Enter a market" opens the existing search (`Where` in `Scan.tsx`). Unsupported area → the existing coverage check. |
| 3 | **Scan** | scan / radar | The existing radar sweep (`RadarOnce`) + "n opportunities in {area}", Personalize your Market Radar. |
| 4 | **Market Radar builder** | radarBuild | Replace the swipe cards (`OppCard`) with her 10 signals: Add / Not now, keyboard (→ / ←), "n of 10 added · Add at least 5", Add everything. Picks seed For you (as today). |
| 5 | **Radar ready** | radarMap | Same copy, Show me opportunities. |
| 6 | **Sign up** | signup / suEmail / suCode | Google + email (code) on web; Apple kept as a button (web Sign in with Apple exists). "Already have an account?" → `/login`. |
| 7 | **Your name** | name | Same, two fields in the panel. |
| 8 | **Home + alerts** | home + notifications | Land on `/home` (For you). "Your Market Radar is set up": on web the ask is **email alerts** (on by default) plus an optional browser notification permission, not an iOS prompt. |
| 9–11 | **Freebie tour** | plan | Her three cards as a callout tour on the real map (the Coach / spotlight pattern already in Home), on real Silver Lake lots: comps estimate, Max build, Profit potential. |
| 12–13 | **Trial + paywall** | trial / pay | **Stripe, not the App Store:** the existing web `OfferSheet` (17 Dec, already matched to the mobile sheet: Yearly / Monthly, "Due today $0.00", "You'll continue securely with Stripe", promo code, no Restore purchase) with the existing trial timeline. Prices from `lib/pricing.config.ts`. Declining keeps the current "locked tile" behaviour. |

## Decided (18 Dec)

- **Order:** follow mobile, builder first (16 Dec design sync, Jimsy; Ann and Christian agreed: consistent is better). Trim the copy to mobile's.
- **Web real estate:** a wider panel, a hint of the scoring and the estimate, no "Learn more" flip; move on by itself after the scan; no house numbers on the map (16 Dec sync).
- **Paywall:** new web sign-ups must go through it (#ws-web 17 Dec, Jimsy); it opens as Home lands (William) and can't be dismissed, with the map visible behind it. Trial-ended and churned users: dismissable, then free browsing.
- **Alerts:** email (William).
- **Market step:** "near me" uses the demo location; Enter my market opens the search. Jimsy kept location / enter address as it is ("this is fine").

## Changed (31 Dec, #ws-web, Jimsy's feedback)

- **Landing:** opens on a welcome (the isometric house: overlooked → room to build → real profit, landing in the map), then plays by itself, from what others see to what Breezy sees. No "See what Breezy sees" press; one button.
- **Market:** the browser's own location prompt comes up at once (replaces "no fake OS dialog" / "near me uses the demo location" above); allowed → the scan starts with no further press. The prototype still opens Silver Lake.
- **Alerts:** on by default, "Your Market Radar is on", Got it. No setup.
- **The property on us:** always one with room to build and a profit, fully unlocked.

## Built

See the Onboarding section of `CLAUDE.md`: `app/onboarding/page.tsx`, `components/home/RadarAlerts.tsx`, the `required` paywall in `components/billing/Paywall.tsx`, the hand-off in `app/home/page.tsx`.

## Still open

- Breezy 1.0 users onboarding into Nimbus on web (Christian's proposal).
- Ann and Christian's updated mobile landing and onboarding (17 Dec): re-check the copy when it lands.
