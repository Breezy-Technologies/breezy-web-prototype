// Nimbus pricing (launch January 2027): every price, allowance, pack, trial and offer in
// one typed place. Components read from here and never hard-code a price or a limit, so
// changing a figure is a one-line edit. Billing itself is mocked (lib/billing.ts).

export type Metered = "maxBuild" | "roi" | "contacts";
export type Unmetered = "comps" | "assistant" | "alerts" | "news";
export type Feature = Metered | Unmetered;

export type Money = { amount: number; currency: "USD" };
const usd = (amount: number): Money => ({ amount, currency: "USD" });

export type Sku = {
  id: string;
  label: string;
  /** Credits added per feature on purchase. */
  adds: Partial<Record<Metered, number>>;
  /** Total price of the SKU. */
  price: Money;
  /** Price per report (packs), for side-by-side comparison. */
  each?: Money;
  /** The single-unit SKU this one is compared against (packs). */
  vs?: string;
};

export const PRICING = {
  plan: {
    id: "agents-pro",
    name: "Agents Pro",
    price: usd(24.9),
    was: usd(39.9),
    period: "month" as const,
    badge: "Special offer",
    tagline: "$24.90/month for $500/month in value",
    seats: 1,
    footnote: "2027 offer. Terms may change.",
  },
  /** The regular paywall (17 Dec, matched to the mobile "Try Agents Pro for free" sheet,
   *  Figma Project Nimbus (Core) 9750:46452): Monthly or Yearly, the trial first. */
  paywall: {
    monthly: usd(39),
    yearlyPerMonth: usd(32),
    yearlyTotal: usd(384),
    trialDays: 14,
    default: "monthly" as "monthly" | "yearly",
  },
  /** Monthly allowances; reset on the renewal date. **Reports are one pool (17 Dec; 16 Dec
   *  handover sync, Christian: "you have 5 reports, you're using 3 out of 5"; James: "it's just
   *  report")**: one report opens both Build potential (Underbuilt) and ROI on a property
   *  (Julia, 17 Dec). */
  allowance: { reports: 5, contacts: 25 },
  /** What the plan includes, in the order the offer card lists it. */
  included: [
    ["Comps & notes", "Unlimited"],
    ["AI assistant", "Unlimited"],
    ["Market Radar alerts", "Unlimited"],
    ["Inman News", "Included"],
    ["Underbuilt & ROI reports", "5 / month"],
    ["Owner contacts", "25 / month"],
  ] as [string, string][],
  names: { maxBuild: "Max Build report", roi: "ROI report", contacts: "owner contact", comps: "Comps", assistant: "AI assistant", alerts: "Market Radar alerts", news: "Inman News" } satisfies Record<Feature, string>,
  /** Paid overages once the allowance runs out, bought as credits. */
  skus: [
    // One pool of reports (Underbuilt or ROI): the mobile "Unlock reports" prices (23 Dec, Figma
    // 10365:185277; Ann, 21 Dec): $79.90 for one, $63.90 each for five.
    { id: "rep-1", label: "1 report", adds: { maxBuild: 1 }, price: usd(79.9) },
    { id: "rep-5", label: "5 reports", adds: { maxBuild: 5 }, price: usd(63.9 * 5), each: usd(63.9), vs: "rep-1" },
    { id: "ct-10", label: "10 owner contacts", adds: { contacts: 10 }, price: usd(5) },
  ] as Sku[],
  /** Which SKUs the upsell sheet offers for each metered feature: [single, pack] pairs. */
  upsell: {
    maxBuild: [["rep-1", "rep-5"]],
    roi: [["rep-1", "rep-5"]],
    contacts: [["ct-10"]],
  } as Record<Metered, string[][]>,
  /** Offers by user segment. `card`: a card is required upfront. */
  segments: {
    new2: { label: "Breezy 2.0, new user", trialDays: [14, 30] as const, card: false },
    churned1: { label: "Breezy 1.0, churned", trialDays: 60, card: true },
    trial1: { label: "Breezy 1.0, trial never paid", trialDays: 30, card: true },
    neverTrial1: { label: "Breezy 1.0, never activated trial", trialDays: 30, card: true },
    paying1: { label: "Breezy 1.0, paying", billingDelayDays: 14, card: false },
  },
  /** Trial-end reminders (the trial timeline in the offer sheet): an email and an in-app
   *  notice this many days before the trial ends, then a last email the day before. */
  trialReminders: { firstDaysBefore: 3, lastDaysBefore: 1 },
  /** Shown before a cancel is confirmed (Tao / James, Dec): this price for `months` months,
   *  starting at the next renewal (yearly plans: when the paid year ends), no refunds; then
   *  the plan's own price again. */
  saveOffer: { price: usd(9.9), period: "month" as const, months: 3 },
} as const;

export type Segment = keyof typeof PRICING.segments;

/** The pool a metered feature draws from: Max Build and ROI share "reports". */
export const poolOf = (f: Metered): "reports" | "contacts" => (f === "contacts" ? "contacts" : "reports");
/** The monthly allowance a feature draws from (5 reports for Max Build or ROI, 25 contacts). */
export const allowanceOf = (f: Metered) => PRICING.allowance[poolOf(f)];
export const sku = (id: string) => PRICING.skus.find(s => s.id === id)!;
export const money = (m: Money, period?: string) => `$${m.amount.toFixed(2)}${period ? `/${period}` : ""}`;
/** Saving of a pack's per-report price against its single SKU, in whole percent. */
export const saving = (s: Sku) => (s.vs && s.each ? Math.round((1 - s.each.amount / sku(s.vs).price.amount) * 100) : 0);

/** The holiday paywall (26 Nov, Figma "Onboarding redesign" 2CKvKeUl6XgruMBITGkHbt, section
 *  1800:12372 "New experience (new users)"), adapted to web. Two plans, Essential and Unlimited.
 *  The web shows full prices; the 50% (`pct`, `until`, the `now` prices) is the iPhone app's
 *  offer and the web gift for existing web subscribers (HolidayClaim). Essential's figures are the design's; **Unlimited's are placeholders**
 *  (the design still says Elite) until pricing confirms them. */
export const HOLIDAY_PAYWALL = {
  press: ["AXIOS", "HOUSINGWIRE", "Los Angeles Times", "inman"],
  pct: 50,
  until: "March 31",
  plans: {
    essential: {
      name: "Essential",
      features: [["Comps", "15/mo"], ["Underbuilt Radar", "5/mo"], ["Branded reports", "Breezy Theme"], ["AI Note Taker", "Unlimited"], ["AI Assistant", "Unlimited"], ["Pipeline", "Unlimited"]],
      yearly: { mo: 32, total: 384, now: { mo: 16, total: 192 } },
      monthly: { mo: 39.9, now: { mo: 19.95 } },
    },
    unlimited: {
      name: "Unlimited",
      features: [["Comps", "Unlimited"], ["Underbuilt Radar", "Unlimited"], ["Branded reports", "Your brand"], ["AI Note Taker", "Unlimited"], ["AI Assistant", "Unlimited"], ["Pipeline", "Unlimited"]],
      yearly: { mo: 64, total: 768, now: { mo: 32, total: 384 } },
      monthly: { mo: 79.9, now: { mo: 39.95 } },
    },
  },
} as const;
export type HolidayTier = keyof typeof HOLIDAY_PAYWALL.plans;
