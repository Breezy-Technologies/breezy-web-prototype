"use client";
// Settings, ported from the Breezy web app (Breezy-Technologies/breezy:
// app/components/Dashboard/SettingsDialog.tsx, SettingsMenu.tsx,
// Settings/Membership/MembershipSettingsContent(.styles).ts + MembershipBillingSidebar.tsx,
// Settings/Billing/BillingSettingsContent(.styles).tsx), light-theme token values inlined.
// Membership and Billing read the mock billing (lib/billing.ts) and the Nimbus pricing
// (lib/pricing.config.ts): Agents Pro, the metered allowances, the trial. Membership's usage
// is the iPhone's (29 Dec, Figma Project Nimbus (Core) 9081:7571); the prototype's usage history
// stays under it. Opened by every
// `paywall.open({ kind: "plan" })` (side nav Settings, the allowance ring, the trial card).
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/components/AppState";
import { billing, discounted, extraOf, paywall, periodEnd, planPrice, useEntitlements, usedOf } from "@/lib/billing";
import { HOLIDAY_PAYWALL, type Metered, PRICING, allowanceOf, money } from "@/lib/pricing.config";
import { BuyMoreSheet, CancelSheet, IncludedSheet, METER, METERS, UsageDetail } from "./Paywall";

type Toast = (text: string, tone?: "positive" | "neutral" | "negative") => void;
const P = PRICING.plan;

// Breezy design tokens, light (app/styles/tokens.light.json).
const T = {
  ink: "#111010", sec: "#4d4745", ter: "#81756f", warn: "#a63852",
  drop1: "rgba(13,12,12,.04)", drop2: "rgba(13,12,12,.08)", line: "rgba(13,12,12,.16)",
  bg: "#f0ebeb", scrim: "rgba(13,12,12,.7)", fill: "rgb(180,124,108)",
};
const hair = `0.5px solid ${T.line}`;
const font = (w: number, s: number, l: number) => `${w} ${s}px/${l}px var(--font-sans)`;

const longDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const dayOffset = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

type Tab = "profile" | "membership" | "billing" | "account" | "ai-note-taker" | "notifications" | "appearance";
const ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: "profile", label: "Profile", icon: "user" },
  { id: "membership", label: "Membership", icon: "identification-card" },
  { id: "billing", label: "Billing", icon: "repeat" },
  { id: "account", label: "Account", icon: "credit-card" },
  { id: "ai-note-taker", label: "AI Note Taker", icon: "file-text" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "appearance", label: "Appearance", icon: "sun" },
];

type Sheet = null | { kind: "cancel" } | { kind: "included" } | { kind: "buy"; f: Metered };
/** The Journeys panel floats over the top right: the dialog leaves it room while it's open. */
function useJourneysOpen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const look = () => requestAnimationFrame(() => setOn(!!document.querySelector("aside[data-journeys]")));
    look(); window.addEventListener("bz-journey-state", look);
    return () => window.removeEventListener("bz-journey-state", look);
  }, []);
  return on;
}
export function SettingsDialog({ tab: tab0, sheet: sheet0, feature, onClose, onToast }: { tab?: string; sheet?: "included" | "buy" | "cancel"; feature?: Metered; onClose: () => void; onToast: Toast }) {
  const [tab, setTab] = useState<Tab>((ITEMS.find(i => i.id === tab0)?.id) ?? "membership");
  // Sheets opened from inside (What's included, Buy more, Cancel membership) sit over the dialog.
  const [sheet, setSheet] = useState<Sheet>(sheet0 === "buy" ? { kind: "buy", f: feature ?? "reports" } : sheet0 ? { kind: sheet0 } : null);
  const journeys = useJourneysOpen();
  useEffect(() => {
    if (sheet) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [sheet, onClose]);

  const menuBtn = (on: boolean): React.CSSProperties => ({ width: "100%", border: 0, borderRadius: 12, display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", cursor: "pointer", textAlign: "left", whiteSpace: "nowrap",
    background: on ? T.drop2 : "transparent", color: on ? T.ink : T.sec, font: font(on ? 700 : 400, 15, 20), transition: "background 160ms ease,color 160ms ease" });
  const heading = (first: boolean): React.CSSProperties => ({ padding: `${first ? 0 : 22}px 12px 8px`, font: font(400, 13, 18), color: T.ter });

  return createPortal(
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 410, background: T.scrim, animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="Settings" onClick={e => e.stopPropagation()}
        style={{ position: "absolute", inset: journeys ? "60px 292px 60px 70px" : "60px 70px", display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 16, background: T.bg, color: T.ink, animation: "riseIn .28s cubic-bezier(.2,.8,.2,1) both" }}>
        <div style={{ flex: "0 0 76px", display: "flex", alignItems: "center", gap: 16, padding: 20, borderBottom: hair }}>
          <h2 style={{ flex: 1, margin: 0, font: font(300, 22, 32), color: T.ink }}>Settings</h2>
          <button onClick={onClose} aria-label="Close dialog" className="st-hover" style={{ width: 40, height: 40, border: 0, borderRadius: 9999, background: T.drop2, color: T.ink, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="ph ph-x" style={{ fontSize: 16 }} />
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
          <style>{`.st-menu:hover{background:${T.drop1}!important;color:${T.ink}!important}.st-hover:hover{background:${T.drop1}}`}</style>
          <aside style={{ flex: "0 0 307px", minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 20, padding: "20px 16px 20px 20px", borderRight: hair, overflow: "hidden auto", boxSizing: "border-box" }}>
            <div role="tablist" aria-label="Settings sections" style={{ display: "flex", flexDirection: "column" }}>
              <div style={heading(true)}>Settings</div>
              {ITEMS.map(it => (
                <button key={it.id} role="tab" aria-selected={tab === it.id} onClick={() => setTab(it.id)} className={tab === it.id ? undefined : "st-menu"} style={menuBtn(tab === it.id)}>
                  <i className={`ph ph-${it.icon}`} style={{ flex: "none", width: 19, fontSize: 19 }} />
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{it.label}</span>
                </button>
              ))}
              <div style={heading(false)}>Breezy</div>
              <button onClick={() => onToast("Teams aren't part of the prototype: Agents Pro is a single seat", "neutral")} className="st-menu" style={menuBtn(false)}>
                <i className="ph ph-buildings" style={{ flex: "none", width: 19, fontSize: 19 }} />
                <span style={{ flex: 1 }}>Team settings</span>
                <i className="ph ph-arrow-up-right" style={{ fontSize: 15, color: T.ter }} />
              </button>
            </div>
            <button onClick={() => onToast("Logging out isn't part of the prototype", "neutral")} style={{ width: "100%", height: 36, border: 0, padding: "8px 12px", background: "transparent", color: T.ink, font: font(400, 15, 20), textAlign: "left", cursor: "pointer" }}>Log out</button>
          </aside>
          <section style={{ position: "relative", flex: 1, minWidth: 0, minHeight: 0, overflow: "auto" }}>
            <div style={{ width: "100%", minHeight: "100%", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "32px 44px 44px", boxSizing: "border-box" }}>
              <div style={{ width: "100%", maxWidth: 900, minWidth: 0, display: "flex", flexDirection: "column" }}>
                {tab === "membership" && <Membership onBilling={() => setTab("billing")} onIncluded={() => setSheet({ kind: "included" })} onCancel={() => setSheet({ kind: "cancel" })} onToast={onToast} onBuy={f => setSheet({ kind: "buy", f })} />}
                {tab === "billing" && <Billing onToast={onToast} onBuy={() => setSheet({ kind: "buy", f: "reports" })} />}
                {tab === "profile" && <Profile onToast={onToast} />}
                {tab === "account" && <Account />}
                {tab === "ai-note-taker" && <NoteTaker onToast={onToast} />}
                {tab === "notifications" && <Notifications />}
                {tab === "appearance" && <Appearance onToast={onToast} />}
              </div>
            </div>
          </section>
        </div>
      </div>
      {sheet?.kind === "included" && <IncludedSheet onClose={() => setSheet(null)} />}
      {sheet?.kind === "cancel" && <CancelSheet onClose={() => setSheet(null)} onToast={onToast} />}
      {sheet?.kind === "buy" && <BuyMoreSheet feature={sheet.f} onClose={() => setSheet(null)} onToast={onToast} />}
    </div>,
    document.body,
  );
}

/* ---------- shared pieces (MembershipSettingsContent.styles / BillingSettingsContent.styles) ---------- */
const PageTitle = ({ children, gap = 16 }: { children: React.ReactNode; gap?: number }) => <h2 style={{ margin: `0 0 ${gap}px`, font: font(400, 20, 26), color: T.ink }}>{children}</h2>;
const outlineBtn: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 18px", border: hair, borderRadius: 9999, background: "transparent", color: T.ink, font: font(700, 14, 18), cursor: "pointer", whiteSpace: "nowrap", boxSizing: "border-box" };
const primaryBtn: React.CSSProperties = { ...outlineBtn, border: 0, padding: "11px 20px", background: T.ink, color: "rgb(253,252,252)" };
function NoteCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", border: hair, borderRadius: 16, padding: "18px 22px", marginTop: 22 }}>
      <i className="ph ph-info" style={{ flex: "none", fontSize: 18, marginTop: 1, color: T.ter }} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12, font: font(400, 14, 20), color: T.sec }}>{children}</div>
    </div>
  );
}

/* ---------- Membership ----------
   The iPhone's Membership (29 Dec; Figma Project Nimbus (Core) 9081:7571), laid out for the web:
   the clay plan card (Free trial / Active / Cancelled, red once cancelled) beside Billing, then
   Usage across (red from 80% used), the prototype's usage history, and Cancel membership.
   Never "credits" in the copy: usage, reports, contacts, extra. */
const shortMonthDay = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const RED = "#c34137";
const label: React.CSSProperties = { margin: 0, font: font(700, 16, 22), color: T.ink };
function Membership({ onBilling, onIncluded, onCancel, onBuy, onToast }: { onBilling: () => void; onIncluded: () => void; onCancel: () => void; onBuy: (f: Metered) => void; onToast: Toast }) {
  const { s, planOn, trialLeft } = useEntitlements();
  const trial = s.status === "trial", gone = !!s.cancelled, unl = s.unlimited, off = discounted(s);
  const end = periodEnd(s), price = planPrice(s), full = PRICING.paywall.monthly;
  if (!planOn) return (
    <>
      <PageTitle>Membership</PageTitle>
      <section style={{ border: hair, borderRadius: 24, padding: "26px 28px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, font: font(300, 30, 34), letterSpacing: "-.02em", color: T.ink }}>No active plan</h3>
            <p style={{ margin: "4px 0 0", font: font(400, 14, 20), color: T.ter }}>The map, search and your saved work stay open. Reports, comps, owner contacts and AI are part of {P.name}.</p>
          </div>
          <span style={{ flex: "none", padding: "6px 14px", borderRadius: 9999, border: hair, font: font(400, 13, 16), color: T.sec }}>{s.status === "expired" ? "Trial ended" : "Inactive"}</span>
        </div>
      </section>
      <NoteCard>
        <span>{s.status === "expired" ? "Your free trial has ended." : "There's no plan on this account."} Start {P.name} to get comps, {PRICING.allowance.reports} Build potential + ROI reports and {PRICING.allowance.contacts} owner contacts every month.</span>
        <button onClick={() => paywall.open({ kind: "offer" })} style={primaryBtn}>Upgrade now</button>
      </NoteCard>
    </>
  );
  const status = unl ? "Unlimited (internal)" : gone ? "Cancelled" : trial ? "Free trial" : "Active";
  const notice = unl ? null
    : gone ? `You'll keep ${P.name} until ${longDate(end)}.${trial ? " You won't be charged." : ""} Re-subscribe to keep your reports, comps and owner contacts.`
    : trial ? `${trialLeft} day${trialLeft === 1 ? "" : "s"} left in your free trial. Your membership starts on ${longDate(end)}.`
    : off ? `You're on a discounted price until ${HOLIDAY_PAYWALL.until}. After this your plan will renew at ${money(full, "month")}.` : null;
  const rows: [string, React.ReactNode][] = [
    ["Plan", "Monthly"],
    gone ? ["Access ends", longDate(end)] : [trial ? "First payment" : "Next payment", `${money(price)} on ${shortMonthDay(end)}`],
    ["Member since", longDate(dayOffset(-(trial ? s.trialDay : 212)))],
  ];
  const card: React.CSSProperties = { minWidth: 0, borderRadius: 24, boxSizing: "border-box" };
  return (
    <>
      <PageTitle>Membership</PageTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16 }}>
        <section aria-label="Your plan" data-plan-card={status} style={{ ...card, display: "flex", flexDirection: "column", padding: "24px 24px 8px", color: "#fdfcfc", background: gone ? "linear-gradient(180deg,#8c2620,#c34137)" : "linear-gradient(180deg,#4a2e27,#ae6a5b)", boxShadow: "inset 0 0 0 .5px rgba(243,242,241,.8)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <h3 style={{ margin: 0, font: font(300, 28, 34), letterSpacing: "-.01em" }}>{P.name}</h3>
            <span style={{ flex: "none", padding: "5px 11px", borderRadius: 40, boxShadow: "inset 0 0 0 1px #fdfcfc", font: font(700, 12, 16) }}>{status}</span>
          </div>
          <p style={{ margin: "2px 0 0", font: font(400, 14, 20) }}>Monthly · {money(price, "month")}</p>
          {notice && (
            <div role="status" style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18, padding: 14, borderRadius: 16, font: font(400, 13, 19), ...(gone ? { background: "#fddcd9", color: T.ink } : { background: "#ae6a5b", boxShadow: "inset 0 0 0 1px rgba(253,252,252,.4)" }) }}>
              <span style={{ display: "flex", gap: 10, textWrap: "pretty" } as React.CSSProperties}><i className="ph ph-info" aria-hidden style={{ flex: "none", fontSize: 17, marginTop: 1 }} />{notice}</span>
              {gone && <button onClick={() => { billing.resubscribe(); onToast(`Welcome back · ${P.name} is active again`, "positive"); }} style={{ ...primaryBtn, height: 40, padding: 0 }}>Re-subscribe</button>}
            </div>
          )}
          <span style={{ flex: 1, minHeight: 20 }} />
          <button onClick={onIncluded} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 52, padding: 0, border: 0, borderTop: "0.5px solid rgba(253,252,252,.5)", background: "none", color: "inherit", font: font(400, 15, 20), cursor: "pointer" }}>What&apos;s included<i className="ph ph-caret-right" aria-hidden style={{ fontSize: 17 }} /></button>
        </section>
        <section aria-label="Billing" style={{ ...card, display: "flex", flexDirection: "column", border: hair, background: "#fdfcfc", padding: "22px 24px 8px" }}>
          <h3 style={{ ...label, marginBottom: 8 }}>Billing</h3>
          <dl style={{ margin: 0 }}>
            {rows.map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, padding: "13px 0", borderBottom: hair }}>
                <dt style={{ margin: 0, font: font(400, 14, 18), color: T.sec }}>{k}</dt>
                <dd style={{ margin: 0, font: font(400, 14, 18), color: T.ink, textAlign: "right" }}>{v}</dd>
              </div>
            ))}
          </dl>
          <span style={{ flex: 1 }} />
          <button onClick={onBilling} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 52, padding: 0, border: 0, background: "none", color: T.ink, font: font(400, 14, 18), cursor: "pointer" }}>Billing history<i className="ph ph-caret-right" aria-hidden style={{ fontSize: 17 }} /></button>
        </section>
      </div>
      <Usage onBuy={onBuy} />
      <h3 style={{ ...label, margin: "32px 0 12px" }}>Usage history</h3>
      <div style={{ border: hair, borderRadius: 24, padding: "20px 24px" }}><UsageDetail /></div>
      {!unl && !gone && <button onClick={onCancel} style={{ alignSelf: "center", marginTop: 26, padding: "10px 20px", border: 0, borderRadius: 9999, background: "transparent", color: "#851b39", font: font(700, 15, 20), cursor: "pointer" }}>Cancel membership</button>}
    </>
  );
}
/** The iPhone's usage block, across: name, bar, "n/m used" (red from 80%), "+n extra" bought. */
function Usage({ onBuy }: { onBuy: (f: Metered) => void }) {
  const { s } = useEntitlements();
  const end = shortMonthDay(periodEnd(s));
  return (
    <section aria-label="Usage" style={{ marginTop: 28 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 12 }}>
        <div>
          <h3 style={label}>Usage</h3>
          <span style={{ font: font(400, 13, 18), color: T.ter }}>{s.unlimited ? "Not counted (internal)" : s.cancelled ? `Yours until ${end}` : `Resets ${end}`}</span>
        </div>
        {!s.unlimited && <button onClick={() => onBuy(METERS.find(f => usedOf(s, f) / allowanceOf(f) >= 0.8) ?? "reports")} className="st-hover" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", margin: "0 -10px 0 0", border: 0, borderRadius: 9999, background: "transparent", color: T.ink, font: font(400, 15, 20), cursor: "pointer" }}>Buy more<i className="ph ph-arrow-circle-right" aria-hidden style={{ fontSize: 20 }} /></button>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${METERS.length},minmax(0,1fr))`, border: hair, borderRadius: 24, background: "#fdfcfc" }}>
        {METERS.map((f, i) => {
          const limit = allowanceOf(f), used = Math.min(limit, usedOf(s, f));
          const pct = s.unlimited ? 0 : Math.round((used / limit) * 100), low = !s.unlimited && used / limit >= 0.8;
          const extra = extraOf(s, f);
          return (
            <div key={f} style={{ minWidth: 0, padding: "20px 22px 18px", borderLeft: i ? hair : 0 }}>
              <div id={`u-${f}`} style={{ font: font(400, 15, 20), color: T.ink }}>{METER[f].title}</div>
              <div style={{ marginTop: 2, font: font(400, 13, 18), color: T.ter }}>{METER[f].sub}</div>
              <div role="progressbar" aria-labelledby={`u-${f}`} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used}
                style={{ height: 6, margin: "12px 0 8px", borderRadius: 9999, background: "rgba(0,0,0,.08)", overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", borderRadius: 9999, background: low ? RED : "#af7f71", transition: "width .4s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, font: font(400, 13, 17) }}>
                <span style={{ color: low ? RED : T.sec }}>{s.unlimited ? "Unlimited" : `${used}/${limit} used`}</span>
                {extra > 0 && <span style={{ color: T.ter }}>+{extra} extra</span>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Billing (BillingSettingsContent) ---------- */
function SubCard({ icon, plan, badge, source, facts, action }: { icon: React.ReactNode; plan: string; badge?: string; source: string; facts: [string, string][]; action?: React.ReactNode }) {
  return (
    <article style={{ border: hair, borderRadius: 24, padding: "26px 28px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
        <div aria-hidden style={{ width: 48, height: 48, flex: "none", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(191,160,151,.28)", color: "rgb(147,89,75)" }}>{icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, font: font(700, 18, 24), color: T.ink }}>{plan}</h3>
            {badge && <span style={{ padding: "5px 12px", borderRadius: 9999, font: font(700, 11, 15), background: "rgba(200,88,80,.12)", color: T.warn }}>{badge}</span>}
          </div>
          <p style={{ margin: "4px 0 0", font: font(400, 14, 20), color: T.sec }}>{source}</p>
          <dl style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,180px))", gap: 18, margin: "18px 0 0" }}>
            {facts.map(([k, v]) => (
              <div key={k} style={{ minWidth: 0 }}>
                <dt style={{ margin: 0, font: font(400, 12, 16), color: T.ter }}>{k}</dt>
                <dd style={{ margin: "2px 0 0", font: font(400, 15, 21), color: T.ink }}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        {action}
      </div>
    </article>
  );
}
const cardIcon = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="2.5" y="5" width="19" height="14" rx="2.6" /><path d="M2.5 10h19" /></svg>;
function Billing({ onToast, onBuy }: { onToast: Toast; onBuy: () => void }) {
  const { s, planOn, trialLeft } = useEntitlements();
  const trial = s.status === "trial";
  return (
    <>
      <PageTitle gap={6}>Subscriptions on this account</PageTitle>
      <p style={{ margin: "0 0 20px", maxWidth: 680, font: font(400, 14, 20), color: T.sec }}>Your Breezy plan and any extra reports or contacts you&apos;ve bought. Payments run through Stripe, where you can change your card and download invoices.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {planOn ? (
          <SubCard icon={cardIcon} plan={P.name} badge={trial ? "Free trial" : undefined} source="Breezy web · billed by Stripe"
            facts={[["Status", s.cancelled ? "Cancelled" : trial ? `Trial, ${trialLeft} day${trialLeft === 1 ? "" : "s"} left` : "Active"], [s.cancelled ? "Access ends" : trial ? "First charge" : "Renews", longDate(periodEnd(s))], ["Amount", `${money(planPrice(s))} / month`]]}
            action={<button onClick={() => onToast("Stripe isn't connected in the prototype", "neutral")} style={{ ...primaryBtn, flex: "none" }}>Manage in Stripe</button>} />
        ) : (
          <SubCard icon={cardIcon} plan="No subscription" source="No paid subscription on this account" facts={[["Status", s.status === "expired" ? "Trial ended" : "Inactive"]]}
            action={<button onClick={() => paywall.open({ kind: "offer" })} style={{ ...primaryBtn, flex: "none" }}>See {P.name}</button>} />
        )}
        <SubCard icon={<i className="ph ph-coins" style={{ fontSize: 22 }} />} plan="Extra reports & contacts" source="Bought as you need them · on top of your monthly allowance · no expiry"
          facts={METERS.map(f => [METER[f].title, String(extraOf(s, f))] as [string, string])}
          action={planOn ? <button onClick={onBuy} className="st-hover" style={{ ...outlineBtn, flex: "none" }}>Buy more</button> : undefined} />
      </div>
    </>
  );
}

/* ---------- The other sections, kept light (the prototype has no accounts) ---------- */
const field: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 2, padding: "10px 16px", borderRadius: 14, border: hair, background: "rgba(253,252,252,.6)" };
function Profile({ onToast }: { onToast: Toast }) {
  const { user } = useApp();
  const ini = user.name.split(" ").map(w => w[0]).join("").slice(0, 2);
  return (
    <>
      <PageTitle>Your profile</PageTitle>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24 }}>
        <span style={{ width: 72, height: 72, borderRadius: 9999, background: "rgb(241,231,228)", display: "flex", alignItems: "center", justifyContent: "center", font: font(400, 24, 28), color: "rgb(147,89,75)" }}>{ini}</span>
        <button onClick={() => onToast("Photos aren't part of the prototype", "neutral")} className="st-hover" style={outlineBtn}>Change photo</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[["First name", user.name.split(" ")[0]], ["Last name", user.name.split(" ").slice(1).join(" ")], ["Email", user.email], ["Brokerage", "Compass"]].map(([k, v]) => (
          <label key={k} style={field}><span style={{ font: font(400, 12, 16), color: T.ter }}>{k}</span><span style={{ font: font(400, 15, 21), color: T.ink }}>{v}</span></label>
        ))}
      </div>
    </>
  );
}
function Account() {
  const { user } = useApp();
  return (
    <>
      <PageTitle>Connected social login</PageTitle>
      <div style={{ display: "flex", alignItems: "center", gap: 14, border: hair, borderRadius: 24, padding: "22px 28px" }}>
        <span style={{ width: 40, height: 40, borderRadius: 9999, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `inset 0 0 0 .5px ${T.line}` }}><i className="ph-bold ph-google-logo" style={{ fontSize: 18 }} /></span>
        <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><span style={{ font: font(700, 15, 20) }}>Google</span><span style={{ font: font(400, 14, 20), color: T.sec }}>{user.email}</span></span>
        <span style={{ padding: "6px 14px", borderRadius: 9999, border: hair, font: font(400, 13, 16), color: T.sec }}>Connected</span>
      </div>
    </>
  );
}
function NoteTaker({ onToast }: { onToast: Toast }) {
  return (
    <>
      <PageTitle gap={6}>AI Note Taker</PageTitle>
      <p style={{ margin: "0 0 20px", maxWidth: 680, font: font(400, 14, 20), color: T.sec }}>Breezy joins your client calls and writes the notes, so the follow-ups are ready when you hang up.</p>
      <NoteCard>
        <span>Connect your calendar to choose which meetings the note taker joins.</span>
        <button onClick={() => onToast("Calendars aren't part of the prototype", "neutral")} style={primaryBtn}>Connect calendar</button>
      </NoteCard>
    </>
  );
}
function Notifications() {
  const rows = ["Market Radar alerts", "New matches on saved searches", "Price changes on saved properties", "Reports ready"];
  const [on, setOn] = useState<Record<string, [boolean, boolean]>>(() => Object.fromEntries(rows.map(r => [r, [true, r !== "Reports ready"]])));
  const sw = (v: boolean, f: () => void, label: string) => (
    <button role="switch" aria-checked={v} aria-label={label} onClick={f} style={{ width: 40, height: 24, padding: 2, border: 0, borderRadius: 9999, cursor: "pointer", background: v ? T.ink : T.drop2, display: "flex", justifyContent: v ? "flex-end" : "flex-start", transition: "background .16s" }}>
      <span style={{ width: 20, height: 20, borderRadius: 9999, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
    </button>
  );
  return (
    <>
      <PageTitle>Notifications</PageTitle>
      <div style={{ border: hair, borderRadius: 24, padding: "8px 28px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 64px 64px", alignItems: "center", padding: "10px 0", font: font(400, 13, 17), color: T.ter }}><span /><span>Email</span><span>Push</span></div>
        {rows.map((r, i) => (
          <div key={r} style={{ display: "grid", gridTemplateColumns: "1fr 64px 64px", alignItems: "center", padding: "14px 0", borderTop: hair }}>
            <span style={{ font: font(400, 15, 20) }}>{r}</span>
            {[0, 1].map(k => <span key={k}>{sw(on[r][k], () => setOn(o => { const n = [...o[r]] as [boolean, boolean]; n[k] = !n[k]; return { ...o, [r]: n }; }), `${r} by ${k ? "push" : "email"}`)}</span>)}
          </div>
        ))}
      </div>
    </>
  );
}
function Appearance({ onToast }: { onToast: Toast }) {
  const [v, setV] = useState("Light");
  return (
    <>
      <PageTitle>Appearance</PageTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
        {(["Light", "Dark", "System"] as const).map(k => (
          <button key={k} onClick={() => { setV(k); if (k !== "Light") onToast("The prototype's app UI is light only; the map has a dark type under Layers", "neutral"); }} aria-pressed={v === k}
            style={{ display: "flex", flexDirection: "column", gap: 12, padding: 12, borderRadius: 20, border: 0, cursor: "pointer", background: "transparent", boxShadow: `inset 0 0 0 ${v === k ? 1.5 : 0.5}px ${v === k ? T.ink : T.line}`, textAlign: "left" }}>
            <span style={{ height: 96, borderRadius: 12, background: k === "Light" ? "rgb(253,252,252)" : k === "Dark" ? "#302d2d" : "linear-gradient(90deg,rgb(253,252,252) 50%,#302d2d 50%)", boxShadow: `inset 0 0 0 .5px ${T.line}` }} />
            <span style={{ font: font(v === k ? 700 : 400, 15, 20), color: T.ink, paddingLeft: 4 }}>{k}</span>
          </button>
        ))}
      </div>
    </>
  );
}
