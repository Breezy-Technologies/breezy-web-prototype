"use client";
import { useEffect, useRef, useState } from "react";
import { PAYWALL_VERSIONS, billing, paywall, useEntitlements } from "@/lib/billing";
import { handoff } from "@/lib/auth/handoff";
import { AllowanceRing, BillingDevPanel, TrialCard } from "../billing/Paywall";
import { CreateButton, CreateStyle } from "./CreateMenu";
import { Ring } from "./GetStarted";
import { getStarted, useGetStarted } from "@/lib/getStarted";
import { useReel } from "../useReel";

// Reports (30 Nov): a place, not a footer link, with the iPhone tab bar's icon; Inman News
// takes the tab bar's newspaper (Figma "Breezify 📱Mobile", Tab bar - icons 5159:1052).
const MAIN: [string, string][] = [["Map", "/nav/map-iso.png"], ["Reports", "/nav/reports.svg"], ["Comps", "/nav/comps-iso.png"], ["Underbuilt", "/nav/radar.png"], ["AI Notes", "/nav/ai-notes-new.svg"], ["Assistant", "/nav/assistant.png"], ["Inman News", "/nav/news.png"]];
// Plan-gated places (Nimbus pricing): a small lock shows on them while no trial / plan is active.
const GATED = new Set(["AI Notes", "Assistant", "Inman News", "Comps"]);
// "Upgrade to team" is gone (Nimbus: one single-seat plan); the trial / plan card takes its place.
const FOOT: [string, string, boolean?][] = [["Settings", "ph-gear"]];

// Optical size per icon (relative to the 28px box).
const ICON_SCALE: Record<string, number> = { "Buyer search": 0.82, Map: 1.18, Comps: 1.1, Underbuilt: 0.86, "AI Notes": 0.86, Assistant: 0.9, Reports: 1, "Inman News": 1 };

export const NAV_W = { collapsed: 56, expanded: 239 };

/* Exploration (10 Nov review): Comps and Underbuilt read as actions, like
   Claude's "New chat" / "Search": verb labels at the top of the nav, plain
   rows (regular weight, no selected pill, since an action is not a place), with
   their existing icons. The places (Map, AI Notes, Assistant) follow under a
   hairline and keep the dark pill. "classic" is the previous nav; the Dev menu
   switches between them (localStorage `bz-nav-style`). Not wired to flows yet. */
// New navigation (14 Nov, branch new-navigation): "create-*" put one primary Create
// action at the top (see CreateMenu.tsx); the places follow. Default on this branch.
type NavStyle = "actions" | "classic" | "create-menu" | "create-flyout" | "create-launcher";
const NAV_STYLES: [NavStyle, string, string][] = [
  ["create-menu", "Create: menu", "ph-plus-circle"], ["create-flyout", "Create: card flyout", "ph-squares-four"],
  ["create-launcher", "Create: launcher", "ph-app-window"], ["actions", "Actions list", "ph-lightning"], ["classic", "Classic", "ph-list"]];
// "New buyer search" (12 Nov review): an explicit way into location search, since some
// agents won't realise the search field is where a buyer search starts. It opens the
// search step, then offers Save search once an area is picked.
const ACTIONS: [string, string, string][] = [["Comps", "Run comps", "/nav/comps-iso.png"], ["Underbuilt", "Find underbuilt", "/nav/radar.png"], ["Buyer search", "New buyer search", "/ui/pin-3d.png"]];
const PLACES = MAIN.filter(([k]) => !ACTIONS.some(a => a[0] === k));
// Default (25 Nov, William): the card flyout (clay "+" Create). A style picked in the Dev
// menu lasts for the session only (sessionStorage), so every new visit, and every reset,
// starts on the flyout.
export const NAV_STYLE_KEY = "bz-nav-style";
const DEFAULT_NAV: NavStyle = "create-flyout";
function useNavStyle(): [NavStyle, (s: NavStyle) => void] {
  const [v, setV] = useState<NavStyle>(DEFAULT_NAV);
  useEffect(() => { try { localStorage.removeItem(NAV_STYLE_KEY); const s = sessionStorage.getItem(NAV_STYLE_KEY); if (NAV_STYLES.some(n => n[0] === s)) setV(s as NavStyle); } catch {} }, []);
  return [v, (n: NavStyle) => { setV(n); try { sessionStorage.setItem(NAV_STYLE_KEY, n); } catch {} }];
}

function NavIcon({ k, ic, size = 28, locked }: { k: string; ic: string; size?: number; locked?: boolean }) {
  return (
    <span style={{ position: "relative", flex: "none", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {ic.startsWith("ph-")
        ? <span style={{ width: 26, height: 26, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg,rgb(250,246,244),rgb(232,219,214))", boxShadow: "inset 0 0 0 1px rgba(147,89,75,.18),0 1px 2px rgba(30,18,12,.12)" }}><i className={`ph-fill ${ic}`} style={{ fontSize: 16, color: "rgb(147,89,75)" }} /></span>
        : <span style={{ flex: "none", width: size * (ICON_SCALE[k] || 1), height: size * (ICON_SCALE[k] || 1), background: `url(${ic}) center/contain no-repeat` }} />}
      {locked && <span title="Part of Agents Pro" style={{ position: "absolute", right: -4, bottom: -3, width: 15, height: 15, borderRadius: 9999, background: "rgb(253,252,252)", boxShadow: "0 0 0 1px rgba(13,12,12,.1)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-lock-simple" style={{ fontSize: 9, color: "rgb(147,89,75)" }} /></span>}
    </span>
  );
}

// A place: dark pill when it's the current page (design rule).
function PlaceRow({ k, ic, on, expanded, onPick, light, locked }: { k: string; ic: string; on: boolean; expanded: boolean; onPick?: (k: string) => void; light?: boolean; locked?: boolean }) {
  return (
    <button title={k} onClick={() => onPick?.(k)} className={on ? "" : "btn-ghost"}
      style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 6px", border: "none", borderRadius: 12, cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden", background: on ? "rgb(52,47,46)" : undefined, boxShadow: on ? "inset 0 1px 0 rgba(255,255,255,.08),0 2px 6px rgba(30,18,12,.18)" : "none" }}>
      <NavIcon k={k} ic={ic} locked={locked} />
      {expanded && <span style={{ font: `${light ? 400 : 700} 15px/20px var(--font-sans)`, color: on ? "var(--paper)" : light ? "var(--ink)" : "rgb(77,71,69)" }}>{k}</span>}
    </button>
  );
}

/** A Dev menu action; `group` is its category (the menu lists categories, each opening a submenu). */
export type DevAction = { label: string; icon: string; run: () => void; group?: string };

export function SideNav({ expanded, onToggle, active = "Map", onPick, userName, dev = [] }: { expanded: boolean; onToggle: () => void; active?: string; onPick?: (k: string) => void; userName: string; dev?: DevAction[] }) {
  const [navStyle, setNavStyle] = useNavStyle();
  const { planOn, s: bill } = useEntitlements();
  const reel = useReel(); // recording mode: no trial card or Dev menu in frame
  const lockOf = (k: string) => !planOn && GATED.has(k);
  const [planDev, setPlanDev] = useState(false);
  const devAll: DevAction[] = [
    ...dev,
    { group: "Plan & billing", label: "Plan state…", icon: "ph-credit-card", run: () => setPlanDev(true) },
    // Paywall (27 Nov, William): View opens one version straight away (a preview: nothing is
    // started, no setting changes), so the team can compare them; Use in the journey picks the
    // version every real paywall moment opens (locked reports, Contact owner, Get comps, upgrades…).
    ...PAYWALL_VERSIONS.map(([k, label, icon]) => ({ group: "Paywall", label: `View: ${label}`, icon, run: () => paywall.open({ kind: "offer", preview: true, version: k }) })),
    ...PAYWALL_VERSIONS.map(([k, label]) => ({ group: "Paywall", label: `Use in the journey: ${label}${(bill.paywallStyle === "holiday" ? "holiday" : "web") === k ? " ✓" : ""}`, icon: "ph-signpost", run: () => billing.set({ paywallStyle: k }) })),
    // Holiday gift for existing web subscribers (3 Dec mid-sprint): a preview of the claim modal
    // (nothing claimed). Plan state… has the matching presets.
    // The entry paywall by user state (21 Dec): sets the plan state, then opens it as Home would.
    { group: "Paywall", label: "Entry: new user (trial or buy reports, can't close)", icon: "ph-door", run: () => { billing.preset("new"); setTimeout(() => paywall.open({ kind: "offer", gate: "new" }), 50); } },
    { group: "Paywall", label: "Entry: lapsed user (closes into exploration)", icon: "ph-door-open", run: () => { billing.preset("expired"); setTimeout(() => paywall.open({ kind: "offer", gate: "lapsed" }), 50); } },
    { group: "Plan & billing", label: "View: your plan got an upgrade", icon: "ph-door-open", run: () => paywall.open({ kind: "upgrade" }) },
    { group: "Paywall", label: "View: Holiday gift (web subscriber)", icon: "ph-gift", run: () => paywall.open({ kind: "holiday", preview: true }) },
    // Log in with the iPhone (27 Nov, William): the scan-to-link login (QR, email link, 6-digit
    // code) and the simulated iPhone. "Simulate phone" on the login screen approves the QR here.
    // Reel (recording) mode (22 Dec, William: an entry point on main for screen recording). The shot
    // list at /reel has a link per take; each turns recording mode on for that page (lib/reel.ts).
    { group: "Reel (recording)", label: "Open the shot list", icon: "ph-film-strip", run: () => location.assign("/reel") },
    { group: "Reel (recording)", label: "Record: onboarding landing", icon: "ph-film-slate", run: () => location.assign("/onboarding?reel=1") },
    { group: "Reel (recording)", label: "Record: Home (Silver Lake)", icon: "ph-film-slate", run: () => location.assign("/home?reel=1") },
    { group: "Log in (QR)", label: "iPhone nudges to the computer (/start)", icon: "ph-device-mobile-camera", run: () => location.assign("/start") },
    { group: "Log in (QR)", label: "Log in screen (scan the QR)", icon: "ph-qr-code", run: () => location.assign("/login") },
    { group: "Log in (QR)", label: "iPhone: 6-digit code screen", icon: "ph-device-mobile", run: () => location.assign("/link?mode=code") },
    { group: "Log in (QR)", label: "Log out, then the log in screen", icon: "ph-sign-out", run: () => { handoff.signOut(); location.assign("/login"); } },
    { group: "Plan & billing", label: `Unlimited (internal): ${bill.unlimited ? "on" : "off"}`, icon: "ph-infinity", run: () => billing.set({ unlimited: !bill.unlimited }) },
    ...NAV_STYLES.map(([k, label, icon]) => ({ group: "Side nav", label: `${label}${k === navStyle ? " ✓" : ""}`, icon, run: () => setNavStyle(k) }))];
  return (
    <nav style={{ position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 80, width: expanded ? NAV_W.expanded : NAV_W.collapsed, display: "flex", flexDirection: "column", background: "var(--nav-bg)", overflow: "hidden", transition: "width .45s cubic-bezier(.2,.8,.2,1)" }}>
      <div style={{ flex: "none", height: 72, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", whiteSpace: "nowrap" }}>
        <button onClick={onToggle} title={expanded ? "Collapse sidebar" : "Expand sidebar"} className="btn-ghost" style={{ flex: "none", width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ width: 20, height: 17, background: "rgb(48,42,40)", WebkitMask: "url(/brand/sidebar-simple.svg) center/contain no-repeat", mask: "url(/brand/sidebar-simple.svg) center/contain no-repeat" }} />
        </button>
        {expanded && <span title="Breezy" style={{ flex: "none", width: 68, height: 23, background: "var(--ink)", WebkitMask: "url(/brand/splash-wordmark.svg) left center/contain no-repeat", mask: "url(/brand/splash-wordmark.svg) left center/contain no-repeat", animation: "fadeIn .3s ease .1s both" }} />}
      </div>
      {navStyle.startsWith("create-") ? (
        // One constant primary Create action, then the places (dark pill on the current one).
        <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: 8 }}>
          <div style={{ padding: "2px 0 10px" }}>
            <CreateButton variant={navStyle.slice(7) as CreateStyle} expanded={expanded} navW={expanded ? NAV_W.expanded : NAV_W.collapsed} locked={lockOf} onPick={k => onPick?.(k)} />
          </div>
          <GettingStartedRow expanded={expanded} />
          {PLACES.map(([k, ic]) => <PlaceRow key={k} k={k} ic={ic} on={k === active} expanded={expanded} onPick={onPick} light locked={lockOf(k)} />)}
        </div>
      ) : navStyle === "actions" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: 8 }}>
          <GettingStartedRow expanded={expanded} />
          {ACTIONS.map(([k, label, ic]) => (
            // An action: a plain row with a verb, like Claude's "New chat". No selected state.
            <button key={k} data-tour={"create-" + k} title={label} onClick={() => onPick?.(k)} className="btn-ghost"
              style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 6px", border: "none", borderRadius: 12, cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden" }}>
              <NavIcon k={k} ic={ic} locked={lockOf(k)} />
              {expanded && <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--ink)" }}>{label}</span>}
            </button>
          ))}
          <span style={{ height: 1, margin: "8px 6px", background: "rgba(13,12,12,.1)" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {PLACES.map(([k, ic]) => <PlaceRow key={k} k={k} ic={ic} on={k === active} expanded={expanded} onPick={onPick} light locked={lockOf(k)} />)}
          </div>
        </div>
      ) : (
      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: 8 }}>
        {MAIN.map(([k, ic]) => {
          const on = k === active;
          return (
            // Selected: dark pill (restored). Icons sit in the same 28px box; flat, wide icons (map,
            // comps) get a little extra size so they read at the same visual weight as the round ones.
            <button key={k} title={k} onClick={() => onPick?.(k)} className={on ? "" : "btn-ghost"}
              style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 6px", border: "none", borderRadius: 12, cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden", background: on ? "rgb(52,47,46)" : undefined, boxShadow: on ? "inset 0 1px 0 rgba(255,255,255,.08),0 2px 6px rgba(30,18,12,.18)" : "none" }}>
              <NavIcon k={k} ic={ic} locked={lockOf(k)} />
              {expanded && <span style={{ font: "700 15px/20px var(--font-sans)", color: on ? "var(--paper)" : "rgb(77,71,69)" }}>{k}</span>}
            </button>
          );
        })}
      </div>
      )}
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 8px 16px" }}>
        {!reel && <TrialCard expanded={expanded} />}
        {FOOT.map(([k, ic, dot]) => (
          <button key={k} title={k} onClick={() => onPick?.(k)} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: 0, border: "none", whiteSpace: "nowrap" }}>
            <span style={{ position: "relative", flex: "none", width: 40, height: 40, borderRadius: 9999, background: "rgba(13,12,12,.07)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className={`ph-bold ${ic}`} style={{ fontSize: 18, color: "rgb(48,42,40)" }} />
              {dot && <span style={{ position: "absolute", right: 1, top: 1, width: 9, height: 9, borderRadius: 9999, background: "rgb(169,44,72)", boxShadow: "0 0 0 2px var(--nav-bg)" }} />}
            </span>
            {expanded && <span style={{ font: "700 15px/20px var(--font-sans)", color: "rgb(77,71,69)" }}>{k}</span>}
          </button>
        ))}
        {dev.length > 0 && !reel && <DevMenu actions={devAll} expanded={expanded} />}
        {planDev && <BillingDevPanel left={(expanded ? NAV_W.expanded : NAV_W.collapsed) + 8} onClose={() => setPlanDev(false)} />}
        <button title={userName} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: 0, border: "none", whiteSpace: "nowrap" }}>
          {expanded ? <span style={{ flex: "none", width: 40, height: 40, borderRadius: 9999, background: "url(/photos/avatar.jpg) center/cover", boxShadow: "0 0 0 2px var(--paper)" }} />
            : <AllowanceRing><span style={{ flex: "none", width: 40, height: 40, borderRadius: 9999, background: "url(/photos/avatar.jpg) center/cover", boxShadow: "0 0 0 2px var(--paper)" }} /></AllowanceRing>}
          {expanded && <span style={{ font: "700 15px/20px var(--font-sans)", color: "rgb(77,71,69)" }}>{userName}</span>}
        </button>
      </div>
    </nav>
  );
}

/* "Getting started" (18 Nov review, like Mixpanel / June's sidebars): the Make Breezy
   yours entry lives in the nav, under Create, until every task is done: a progress ring
   and the count; collapsed, just the ring. It opens the checklist beside the nav. A
   hairline separates it from the places. */
function GettingStartedRow({ expanded }: { expanded: boolean }) {
  const gs = useGetStarted();
  const reel = useReel();
  if (gs.all || reel) return null;
  return (
    <>
      <button data-gs-open="" data-tour="getting-started" title="Getting started" onClick={() => getStarted.show(!gs.open)} className={gs.open ? "" : "btn-ghost"}
        style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 6px", border: "none", borderRadius: 12, cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden", background: gs.open ? "rgba(13,12,12,.07)" : undefined }}>
        <span style={{ flex: "none", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}><Ring n={gs.n} size={24} dark={false} label={false} /></span>
        {expanded && <>
          <span style={{ flex: 1, textAlign: "left", font: "400 15px/20px var(--font-sans)", color: "var(--ink)" }}>Getting started</span>
          <span style={{ font: "400 13px/16px var(--font-sans)", color: "rgb(129,117,111)", marginRight: 4 }}>{gs.n}/4</span>
        </>}
      </button>
      <span style={{ height: 1, margin: "8px 6px", background: "rgba(13,12,12,.1)" }} />
    </>
  );
}

// Developer menu: a footer button that opens a small popover beside the nav. Actions are
// grouped by category (18 Nov review): the popover lists the categories, and hovering
// (or clicking) one opens its actions in a submenu beside it.
function DevMenu({ actions, expanded }: { actions: DevAction[]; expanded: boolean }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ left: 0, bottom: 0 });
  const [cat, setCat] = useState<{ g: string; top: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) { setCat(null); return; }
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("[data-devmenu]")) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("mousedown", close); window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", esc); };
  }, [open]);
  const toggle = () => {
    const r = btn.current?.getBoundingClientRect();
    if (r) setPos({ left: (expanded ? 239 : 56) + 8, bottom: window.innerHeight - r.bottom });
    setOpen(o => !o);
  };
  const groups: string[] = [];
  actions.forEach(a => { const g = a.group || "Other"; if (!groups.includes(g)) groups.push(g); });
  const ICON: Record<string, string> = { "Reel (recording)": "ph-film-strip", "Onboarding & activation": "ph-rocket-launch", "Plan & billing": "ph-credit-card", "Search states": "ph-magnifying-glass", Snackbars: "ph-chat-centered-text", Property: "ph-house-line", "Saved data": "ph-bookmark-simple", Reports: "ph-files", "Side nav": "ph-sidebar-simple", Other: "ph-dots-three" };
  const panel: React.CSSProperties = { position: "fixed", zIndex: 200, display: "flex", flexDirection: "column", padding: 6, borderRadius: 14, background: "var(--paper)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.12),0 12px 32px rgba(24,14,10,.16)" };
  const row: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, height: 34, padding: "0 10px", border: "none", borderRadius: 8, font: "400 13px/16px var(--font-sans)", color: "var(--ink)", cursor: "pointer", textAlign: "left", whiteSpace: "nowrap" };
  const items = cat ? actions.filter(a => (a.group || "Other") === cat.g) : [];
  return (
    <div data-devmenu="">
      <button ref={btn} title="Developer" onClick={toggle} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", height: 40, padding: 0, border: "none", whiteSpace: "nowrap" }}>
        <span style={{ flex: "none", width: 40, height: 40, borderRadius: 9999, background: open ? "var(--ink)" : "rgba(13,12,12,.07)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.12)", display: "flex", alignItems: "center", justifyContent: "center", transition: "background .15s" }}>
          <i className="ph-bold ph-code" style={{ fontSize: 18, color: open ? "var(--paper)" : "rgb(48,42,40)" }} />
        </span>
        {expanded && <span style={{ font: "700 15px/20px var(--font-sans)", color: "rgb(77,71,69)" }}>Developer</span>}
      </button>
      {open && (
        <div style={{ ...panel, left: pos.left, bottom: pos.bottom, width: 236, animation: "panelDrop .2s cubic-bezier(.2,.8,.2,1) both" }}>
          <span style={{ padding: "6px 10px 4px", font: "700 11px/14px var(--font-sans)", letterSpacing: ".08em", textTransform: "uppercase", color: "rgb(129,117,111)" }}>Developer</span>
          {groups.map(g => (
            <button key={g} className={cat?.g === g ? "" : "btn-ghost"}
              onMouseEnter={e => setCat({ g, top: (e.currentTarget as HTMLElement).getBoundingClientRect().top - 6 })}
              onClick={e => setCat({ g, top: (e.currentTarget as HTMLElement).getBoundingClientRect().top - 6 })}
              style={{ ...row, background: cat?.g === g ? "rgba(13,12,12,.06)" : undefined }}>
              <i className={`ph ${ICON[g] || "ph-dots-three"}`} style={{ fontSize: 16 }} />
              <span style={{ flex: 1 }}>{g}</span>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: "rgb(129,117,111)" }}>{actions.filter(a => (a.group || "Other") === g).length}</span>
              <i className="ph-bold ph-caret-right" style={{ fontSize: 11, color: "rgb(129,117,111)" }} />
            </button>
          ))}
        </div>
      )}
      {open && cat && (
        <div key={cat.g} style={{ ...panel, left: pos.left + 236 + 6, top: Math.min(cat.top, window.innerHeight - 16 - (items.length * 34 + 12)), minWidth: 220, animation: "fadeIn .12s ease both" }}>
          {items.map(a => (
            <button key={a.label} onClick={() => { setOpen(false); a.run(); }} className="btn-ghost" style={row}>
              <i className={`ph-bold ${a.icon}`} style={{ fontSize: 15 }} />{a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
