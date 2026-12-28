"use client";
// Comps interaction 2.0, right side: the comps list that slides in from the right
// once the detail panel has moved over the left column. The map stays open in the
// middle with a pin per comp (CompPins).
//
// Entry points kept from the comps review screen (CompsReport):
//  - the view switch at the top: Cards (two columns, Sold, Active, then Pending), Table, Analytics
//    (Sold / Active / Pending, four averages, comps as bars), so analytics and the table are one
//    tap away without leaving the map;
//  - Add comps (next best candidates) and Hide excluded, next to it.
// Hovering a card lights its pin; clicking a pin scrolls to its card.
import { StatusBadge } from "../StatusBadge";
import { useEffect, useRef, useState } from "react";
import { fullPrice, shortPrice } from "@/lib/fake";
import { type Comp, compStatus } from "@/lib/comps";
import { LockVeil } from "../billing/Paywall";
import { CompSubject, IncludeGuide } from "./CompWhy";
import { ACTIVE, Analytics, CompCard, GREEN, INK, MUTED, Modal, PENDING, SOLD, Table } from "../report/CompsReport";
import { THINK_MS, type CompsSession } from "./useComps";

type View = "cards" | "table" | "analytics";
const k = (n: number) => n.toLocaleString("en-US");

/** `onAddSold`: the search filters leave sold homes out (status Active / Pending only);
 *  turns Sold on in those same filters. `onClearFilters`: no comp matches the filters. */
/** `locked` (Nimbus paywall, no active trial / plan): the comps still arrive and the first
 *  ones show, then a veil offers Agents Pro. */
export function CompsSide({ cs, width, cols, out, onClose, onEstimate, onAddSold, onClearFilters, filtered, locked, onToast }: { cs: CompsSession; width: number; cols: 1 | 2 | 3; out?: boolean; onClose: () => void; onEstimate: () => void; onAddSold: () => void; onClearFilters: () => void; filtered: number; locked?: boolean; onToast?: (text: string, tone?: "positive" | "neutral" | "negative") => void }) {
  const [view, setView] = useState<View>("cards");
  // The Include / Exclude walkthrough's card: the sold comp whose $/ft² is furthest from the
  // others', so switching it off visibly moves the estimate.
  const incPick = (() => {
    const xs = cs.sold.filter(c => c.sqft > 0); if (xs.length < 2) return -1;
    const m = xs.reduce((a, c) => a + c.ppsf, 0) / xs.length;
    return xs.reduce((b, c) => Math.abs(c.ppsf - m) > Math.abs(b.ppsf - m) ? c : b).i;
  })();
  const est = cs.mine ?? (cs.homePrice > 0 ? Math.round(cs.homePrice / 1000) * 1000 : 0);
  const [adding, setAdding] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<number, HTMLDivElement>());
  const [flash, setFlash] = useState<number | null>(null);
  const narrow = width < 480;
  const addIcon = narrow;
  const { sold, active, total, ready, loading, isReady, isOn, hideExcl } = cs;
  // First Get comps (cs.intro): the AI's steps roll alone in shimmering text for THINK_MS,
  // then skeleton cards fill the panel, then the comps replace them one by one.
  const [thinking, setThinking] = useState(false);
  useEffect(() => {
    if (!cs.intro || ready > 0) { setThinking(false); return; }
    setThinking(true);
    const t = setTimeout(() => setThinking(false), THINK_MS);
    return () => clearTimeout(t);
  }, [cs.key, cs.intro]); // eslint-disable-line react-hooks/exhaustive-deps
  const skelN = cols * 2;

  // A pin picked on the map: show its card (switching back to cards), centred, with a brief ring.
  useEffect(() => {
    if (!cs.focusC) return;
    const i = cs.focusC.i;
    if (view !== "cards") setView("cards");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      cards.current.get(i)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFlash(i);
    }));
    const t = setTimeout(() => setFlash(null), 1400);
    return () => clearTimeout(t);
  }, [cs.focusC]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = (list: Comp[]) => list.map((c, j) => ({ c, n: j + 1, of: list.length })).filter(x => (!hideExcl || isOn(x.c)) && isReady(x.c));
  // R4.4: the header counts what the list shows (Hide excluded drops the excluded ones from both).
  const nSold = shown(sold).length, nActive = shown(active).length, nPending = shown(cs.pending).length, listed = nSold + nActive + nPending;
  const seg: [View, string, string][] = [["cards", "Cards", "squares-four"], ["table", "Table", "table"], ["analytics", "Analytics", "chart-bar"]];

  return (<CompSubject.Provider value={cs.l ? { sqft: cs.l.sqft, beds: cs.l.beds, baths: cs.l.baths, lotFt: Math.round(cs.l.lotAc * 43560) } : null}>
    <div style={{ position: "relative", width, height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 24, background: "var(--paper)", boxShadow: "inset 0 0 0 1px rgb(245,240,238),0 14px 36px rgba(40,26,20,.14)", pointerEvents: "auto",
      animation: out ? "csSideOut .38s cubic-bezier(.4,0,.6,1) both" : "csSideIn .62s cubic-bezier(.2,.8,.2,1) .2s both" }}>
      <style>{`@keyframes csSideIn{from{opacity:.4;transform:translateX(calc(100% + 24px))}to{opacity:1;transform:none}}
@keyframes csSideOut{from{opacity:1;transform:none}to{opacity:.4;transform:translateX(calc(100% + 24px))}}
@keyframes csIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}.cs-in{animation:csIn .55s cubic-bezier(.2,.8,.2,1) both}
@keyframes csDrop{0%{opacity:1;transform:none}35%{opacity:.4;transform:scale(.98)}100%{opacity:0;transform:scale(.92) translateY(10px)}}.cs-drop{animation:csDrop .8s cubic-bezier(.4,0,.6,1) .55s both;pointer-events:none}
@keyframes csShim{from{background-position:120% 0}to{background-position:-20% 0}}.cs-skel{background:linear-gradient(100deg,rgb(244,241,239) 30%,rgb(250,248,247) 50%,rgb(244,241,239) 70%) 0 0/250% 100%;animation:csShim 1.4s linear infinite}
.cs-seg:hover{background:rgba(18,18,18,.05)}.cs-act:hover{background:rgb(228,225,223)!important}
.cs-x:hover{background:rgba(13,12,12,.1)!important}`}</style>

      {/* Header: title, counts + average, then the view switch and the two actions */}
      <div style={{ flex: "none", display: "flex", flexDirection: "column", gap: 12, padding: "18px 18px 14px", boxShadow: "inset 0 -1px 0 rgb(245,240,238)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <span style={{ flex: 1, minWidth: 0, font: "400 24px/30px var(--font-sans)", letterSpacing: "-.02em", color: INK }}>
            {loading ? <>Finding comps<span style={{ color: MUTED }}>…</span></> : cs.manual && total === 0 ? "Pick your comps" : <span key="done" style={{ animation: cs.checkedOf ? "fadeIn .4s ease both" : undefined }}>{listed} Comps to review</span>}
          </span>
          <button className="cs-x" onClick={onClose} title="Close comps" aria-label="Close comps" style={{ flex: "none", width: 36, height: 36, border: "none", borderRadius: 9999, background: "rgba(13,12,12,.06)", color: INK, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="ph-bold ph-x" style={{ fontSize: 15 }} />
          </button>
        </div>
        {loading ? <JobProgress n={Math.min(ready, cs.checkedOf)} of={cs.checkedOf} settling={cs.settling} /> :
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 18px", font: "400 15px/20px var(--font-sans)", color: INK }}>
          {([[nSold, "Sold", SOLD], [nActive, "Active", ACTIVE], [nPending, "Pending", PENDING]] as [number, string, string][]).map(([n, t, c]) => (
            <span key={t} style={{ display: "flex", alignItems: "center", gap: 7 }}><StatusBadge status={t} size={15} />{n} {t}</span>
          ))}
          {cs.average > 0 && <span>Average <b style={{ color: GREEN }}>{fullPrice(Math.round(cs.average / 1000) * 1000)}</b></span>}
        </div>}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div role="tablist" aria-label="Comps view" style={{ display: "flex", gap: 2, padding: 3, borderRadius: 9999, background: "rgba(18,18,18,.06)" }}>
            {seg.map(([v, t, ic]) => (
              <button key={v} role="tab" aria-selected={view === v} title={t} onClick={() => setView(v)} className={view === v ? undefined : "cs-seg"}
                style={{ display: "flex", alignItems: "center", gap: 6, height: 34, padding: narrow ? "0 11px" : "0 13px", border: "none", borderRadius: 9999, cursor: "pointer", font: `${view === v ? 700 : 400} 14px/18px var(--font-sans)`, color: INK, background: view === v ? "rgb(253,252,252)" : "none", boxShadow: view === v ? "0 1px 3px rgba(30,18,12,.14)" : "none", whiteSpace: "nowrap" }}>
                <i className={`ph${view === v ? "-bold" : ""} ph-${ic}`} style={{ fontSize: 16 }} />{!narrow && t}
              </button>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          <button onClick={() => cs.setHideExcl(!hideExcl)} aria-pressed={hideExcl} title={hideExcl ? "Show excluded comps" : "Hide excluded comps"} className={hideExcl ? undefined : "cs-act"}
            style={{ flex: "none", width: 40, height: 40, border: "none", borderRadius: 9999, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", background: hideExcl ? INK : "rgb(236,234,233)", color: hideExcl ? "rgb(253,252,252)" : INK }}>
            <i className={`ph-bold ph-${hideExcl ? "eye-closed" : "eye"}`} style={{ fontSize: 17 }} />
          </button>
          <button onClick={() => setAdding(true)} title="Add comps" className="cs-act"
            style={{ flex: "none", display: "flex", alignItems: "center", gap: 7, height: 40, padding: addIcon ? 0 : "0 16px 0 13px", width: addIcon ? 40 : undefined, justifyContent: "center", border: "none", borderRadius: 9999, cursor: "pointer", background: "rgb(236,234,233)", font: "700 14px/18px var(--font-sans)", color: INK, whiteSpace: "nowrap" }}>
            <i className="ph-bold ph-plus" style={{ fontSize: 16 }} />{!addIcon && "Add comps"}
          </button>
        </div>
      </div>

      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      {/* No plan: the veil waits for the first cards, so the narrated loading still plays. */}
      {locked && !(cs.intro && ready === 0) && <LockVeil access="plan" feature="comps" clear={300} card={Math.min(440, width - 24)} onUnlock={() => {}} onToast={onToast} />}
      <div ref={scroller} data-cards style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 18, padding: "16px 14px 28px", scrollbarWidth: "thin" }}>
        {(!cs.soldAllowed || filtered > 0) && (
          <div style={{ flex: "none", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px 10px 14px", borderRadius: 14, background: cs.soldAllowed ? "rgb(246,245,244)" : "rgb(252,243,236)", font: "400 13px/18px var(--font-sans)", color: INK }}>
            <i className={`ph ph-${cs.soldAllowed ? "funnel-simple" : "warning-circle"}`} style={{ fontSize: 17, color: cs.soldAllowed ? MUTED : "rgb(176,98,52)" }} />
            <span style={{ flex: 1 }}>{cs.soldAllowed ? <>Comps follow your search filters ({filtered} on).</> : <>Your filters leave out sold homes, so there's nothing to estimate from.</>}</span>
            <button onClick={cs.soldAllowed ? onClearFilters : onAddSold} style={{ flex: "none", border: "none", background: "none", padding: 0, font: "700 13px/18px var(--font-sans)", color: INK, textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer", whiteSpace: "nowrap" }}>{cs.soldAllowed ? "Clear filters" : "Show sold"}</button>
          </div>
        )}
        {view !== "cards" && loading && (
          <div className="cs-in" style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderRadius: 16, background: "rgb(246,245,244)", font: "400 14px/19px var(--font-sans)", color: MUTED }}>
            <i className="ph ph-hourglass-medium" style={{ fontSize: 18 }} />The {view === "table" ? "table" : "analytics"} open once the comps are in.
          </div>
        )}
        {view === "analytics" && !loading && (
          <div className="cs-in" style={{ position: "relative", flex: "none", height: 500 }}>
            <Analytics embedded sold={cs.incSold} active={cs.incActive} pending={cs.incPending} lit={cs.hoverC} onHover={cs.setHoverC} />
          </div>
        )}
        {view === "table" && !loading && <div className="cs-in"><Table rows={[...shown(sold), ...shown(active), ...shown(cs.pending)]} isOn={isOn} onToggle={cs.toggle} /></div>}
        {view === "cards" && <>
          {loading && ready === 0 && !cs.intro && <div className="cs-skel" style={{ height: 420, borderRadius: 24 }} />}
          {/* The job is running (BREEZY-7769): every sale it has checked, in arrival order, as a
              partial card. When it ends, match % fills in on the comps it kept and the rest fold
              away into "n other sales checked"; then the Sold / Active / Pending sections. */}
          {loading && cs.checked.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, gap: 12 }}>
              {cs.checked.map(c => {
                const keep = cs.isFinal(c), lit = cs.hoverC === c.i;
                return (
                  <div key={c.i} ref={el => { if (el) cards.current.set(c.i, el); else cards.current.delete(c.i); }} className={cs.settling && !keep ? "cs-drop" : "cs-in"}
                    onMouseEnter={() => cs.setHoverC(c.i)} onMouseLeave={() => cs.setHoverC(null)}
                    style={{ borderRadius: 24, transition: "box-shadow .2s", boxShadow: lit ? `0 0 0 2px ${INK}` : "none" }}>
                    <CompCard compact c={c} n={0} of={0} on vacant={cs.vacant} onToggle={() => {}} pending={!(cs.settling && keep)} />
                  </div>
                );
              })}
              {!cs.settling && <CompSkel />}
            </div>
          )}
          {loading && ready === 0 && cs.intro && !thinking && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "2px 0" }}>
                <span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />
                <span className="cs-skel cs-in" style={{ width: 92, height: 34, borderRadius: 9999 }} />
                <span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, gap: 12 }}>
                {Array.from({ length: skelN }, (_, j) => <CompSkel key={j} delay={j * 0.09} />)}
              </div>
            </div>
          )}
          {cs.manual && <ManualPick cs={cs} />}
          {!loading && total === 0 && !cs.manual && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "48px 16px", textAlign: "center" }}>
              <span style={{ width: 140, height: 110, background: "url('/iso/empty-search.png') center/contain no-repeat" }} />
              <span style={{ font: "400 20px/26px var(--font-sans)", color: INK }}>No comps match your filters</span>
              <span style={{ font: "400 14px/20px var(--font-sans)", color: MUTED, maxWidth: 300 }}>Loosen the filters above or widen the radius to find more.</span>
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                {filtered > 0 && <button className="btn-soft" onClick={onClearFilters} style={{ height: 40, padding: "0 16px", font: "700 14px/18px var(--font-sans)" }}>Clear filters</button>}
                {cs.radius < 2 && <button className="btn-soft" onClick={() => cs.setRadius(2)} style={{ height: 40, padding: "0 16px", font: "700 14px/18px var(--font-sans)" }}>Widen to 2 miles</button>}
              </div>
            </div>
          )}
          {!loading && ([["S", sold, SOLD, "Sold"], ["L", active, ACTIVE, "Active"], ["P", cs.pending, PENDING, "Pending"]] as [string, Comp[], string, string][]).map(([st, list, color, label]) => list.some(isReady) && (
            <div key={st} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "2px 0" }}>
                <span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />
                <span className="cs-in" style={{ height: 34, padding: "0 16px", borderRadius: 9999, background: color, font: "700 14px/34px var(--font-sans)", color: "rgb(253,252,252)" }}>{list.filter(isReady).length} {label}</span>
                <span style={{ flex: 1, height: 1, background: "rgba(13,12,12,.1)" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, gap: 12 }}>
                {shown(list).map(({ c, n, of }, j) => {
                  const lit = cs.hoverC === c.i || flash === c.i;
                  return (
                    <div key={c.i} ref={el => { if (el) cards.current.set(c.i, el); else cards.current.delete(c.i); }} className="cs-in"
                      onMouseEnter={() => cs.setHoverC(c.i)} onMouseLeave={() => cs.setHoverC(null)}
                      style={{ borderRadius: 24, transition: "box-shadow .2s", boxShadow: lit ? `0 0 0 2px ${INK}` : "none" }}>
                      <CompCard compact c={c} n={n} of={of} on={isOn(c)} vacant={cs.vacant} onToggle={() => cs.toggle(c)} hint={j === 0 && list === sold} incHint={c.i === incPick} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {!loading && cs.notUsed.length > 0 && <NotUsed cs={cs} />}
        </>}
        {!(cs.intro && ready === 0) && <span style={{ font: "400 12px/17px var(--font-sans)", color: MUTED }}>Comps are real nearby homes (address, size, beds, baths, lot, year, $/ft², distance, month sold). Prices are value estimates; list prices, dates, days on market and garages are sample data until the listings service is connected.</span>}
      </div>
      <AiTicker on={cs.intro && ready === 0} radius={cs.radius} />
      </div>
      {/* Main action (Figma: "Set price estimate", top right of the comps results): opens the
          export sheet, where the estimate is set and the client report customised. */}
      <div style={{ flex: "none", display: "flex", alignItems: "center", gap: 12, padding: "12px 14px 12px 18px", boxShadow: "inset 0 1px 0 rgb(240,236,234)", background: "var(--paper)" }}>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <span style={{ font: "400 13px/17px var(--font-sans)", color: MUTED, whiteSpace: "nowrap" }}>{loading && !cs.mine ? "Estimate" : <>{cs.incSold.length + cs.incActive.length + cs.incPending.length} comps · {cs.mine ? "Your estimate" : "Estimate"}</>}</span>
          {loading && !cs.mine ? <span style={{ font: "400 15px/22px var(--font-sans)", color: MUTED, whiteSpace: "nowrap" }}>Ready when the comps are</span>
            : <span style={{ font: "700 17px/22px var(--font-sans)", color: GREEN, whiteSpace: "nowrap", animation: "fadeIn .4s ease both" }}>{est > 0 ? fullPrice(est) : "…"}</span>}
        </span>
        <button onClick={onEstimate} disabled={loading}
          style={{ flex: "none", height: 48, padding: "0 22px", border: "none", borderRadius: 9999, background: INK, color: "rgb(253,252,252)", font: "700 15px/20px var(--font-sans)", whiteSpace: "nowrap", opacity: loading ? 0.4 : 1, cursor: loading ? "default" : "pointer" }}>Set price estimate</button>
      </div>


      {adding && (
        <Modal title="Add comps" onClose={() => setAdding(false)}>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: MUTED }}>The next closest matches nearby. They show on the map as you add them.</span>
          <div style={{ display: "flex", flexDirection: "column", maxHeight: 380, overflowY: "auto" }}>
            {cs.candidates.length === 0 && <span style={{ padding: "16px 0", color: MUTED }}>No more comps nearby.</span>}
            {cs.candidates.map(c => (
              <div key={c.i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", boxShadow: "inset 0 -.5px 0 rgba(13,12,12,.12)" }}>
                <span style={{ flex: "none", width: 48, height: 48, borderRadius: 10, background: `url('${c.photo}') center/cover` }} />
                <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                  <span style={{ font: "700 15px/20px var(--font-sans)" }}>{c.addr}</span>
                  <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{compStatus(c)} · {shortPrice(c.price)} · {k(c.sqft)} ft² · {c.mi.toFixed(1)} mi · {c.score}% match</span>
                </span>
                <button className="btn-soft" onClick={() => cs.add(c)} style={{ height: 36, padding: "0 14px", font: "700 13px/16px var(--font-sans)" }}>Add</button>
              </div>
            ))}
          </div>
        </Modal>
      )}
      <IncludeGuide ready={!loading && !cs.settling && view === "cards" && sold.length > 0} />
    </div>
  </CompSubject.Provider>);
}

/** The job's progress while it runs (BREEZY-7769): it only knows how many nearby sales it
 *  has checked, not how many comps it will keep, so the count is of sales checked. */
function JobProgress({ n, of, settling }: { n: number; of: number; settling: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ font: "400 15px/20px var(--font-sans)", color: INK }}>
        {n === 0 ? <span style={{ color: MUTED }}>Searching nearby sales</span>
          : settling ? <>{of} nearby sales checked <span style={{ color: MUTED }}>· picking the closest matches</span></>
          : <>{n} of {of} <span style={{ color: MUTED }}>nearby sales checked</span></>}
      </span>
      <span style={{ position: "relative", height: 4, borderRadius: 9999, background: "rgba(13,12,12,.08)", overflow: "hidden" }}>
        <span style={{ position: "absolute", inset: 0, width: `${of ? (n / of) * 100 : 0}%`, borderRadius: 9999, background: "linear-gradient(90deg,rgb(175,127,113),rgb(132,98,196))", transition: "width .3s ease" }} />
      </span>
    </div>
  );
}

/** When the job ends, the sales it checked and didn't keep fold into one row under the
 *  comps (not greyed: grey means a comp the agent excluded). Open, they can be added. */
function NotUsed({ cs }: { cs: CompsSession }) {
  const [open, setOpen] = useState(false);
  const n = cs.notUsed.length;
  return (
    <div className="cs-in" style={{ display: "flex", flexDirection: "column", borderRadius: 18, background: "rgb(247,245,244)" }}>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 16px", border: "none", background: "none", cursor: "pointer", textAlign: "left", font: "400 14px/19px var(--font-sans)", color: INK }}>
        <i className="ph ph-stack" style={{ fontSize: 18, color: MUTED }} />
        <span style={{ flex: 1 }}><b>{n} other sale{n === 1 ? "" : "s"} checked</b> <span style={{ color: MUTED }}>· not used as comps</span></span>
        <i className={`ph-bold ph-caret-${open ? "up" : "down"}`} style={{ fontSize: 14 }} />
      </button>
      {open && (
        <div style={{ display: "flex", flexDirection: "column", padding: "0 16px 8px", animation: "fadeIn .2s ease both" }}>
          <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED, paddingBottom: 4 }}>Weaker matches on size, distance or date. Add any you'd still use.</span>
          {cs.notUsed.map(c => (
            <div key={c.i} onMouseEnter={() => cs.setHoverC(c.i)} onMouseLeave={() => cs.setHoverC(null)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", boxShadow: "inset 0 -.5px 0 rgba(13,12,12,.12)" }}>
              <span style={{ flex: "none", width: 44, height: 44, borderRadius: 10, background: `url('${c.photo}') center/cover` }} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <span style={{ font: "700 14px/19px var(--font-sans)", color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.addr}</span>
                <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  <span style={{ display: "inline-flex", verticalAlign: "-3px", marginRight: 6 }}><StatusBadge status={compStatus(c)} size={14} /></span>
                  {shortPrice(c.price)} · {k(c.sqft)} ft² · {c.mi.toFixed(1)} mi · {c.score}% match
                </span>
              </span>
              <button className="btn-soft" onClick={() => cs.add(c)} style={{ flex: "none", height: 34, padding: "0 14px", font: "700 13px/16px var(--font-sans)" }}>Add</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A comp card's skeleton: the photo, the address, specs, chips and the three figure
 *  rows, in the card's own shell, shimmering. */
function CompSkel({ delay = 0 }: { delay?: number }) {
  const bar = (w: number | string, h = 14, r = 7): React.CSSProperties => ({ width: w, height: h, borderRadius: r });
  return (
    <div className="cs-in" style={{ display: "flex", flexDirection: "column", gap: 12, padding: "6px 6px 14px", borderRadius: 24, background: "rgb(253,252,252)", boxShadow: "inset 0 0 0 1px rgb(236,231,228)", animationDelay: `${delay}s` }}>
      <span className="cs-skel" style={{ height: 150, borderRadius: 18 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 10px" }}>
        <span className="cs-skel" style={bar("72%", 18, 9)} />
        <span className="cs-skel" style={bar("90%")} />
        <div style={{ display: "flex", gap: 6 }}><span className="cs-skel" style={bar(84, 30, 15)} /><span className="cs-skel" style={bar(44, 30, 15)} /></div>
        {[0, 1, 2].map(r => (
          <div key={r} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 40px", gap: 12, padding: "8px 0", boxShadow: r < 2 ? "inset 0 -.5px 0 rgba(13,12,12,.08)" : "none" }}>
            {[0, 1].map(c => <span key={c} style={{ display: "flex", flexDirection: "column", gap: 6 }}><span className="cs-skel" style={bar("60%", 10, 5)} /><span className="cs-skel" style={bar("85%", 16, 8)} /></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The first Get comps on a property: what the AI is doing, one step at a time, centred
 *  on a top-to-bottom gradient over the panel's bottom half (manages the wait). Each
 *  step shimmers; it fades out as the first comp card arrives. */
const STEP_MS = 1700;
function AiTicker({ on, radius }: { on: boolean; radius: number }) {
  const [mounted, setMounted] = useState(on);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (on) { setMounted(true); setI(0); return; }
    const t = setTimeout(() => setMounted(false), 600);
    return () => clearTimeout(t);
  }, [on]);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setI(n => n + 1), STEP_MS);
    return () => clearInterval(t);
  }, [on]);
  if (!mounted) return null;
  const within = radius < 1 ? `${radius} mi` : `${radius} mile${radius === 1 ? "" : "s"}`;
  const steps = [
    `Searching recent sales within ${within}`,
    "Pulling listing and sale records",
    "Matching size, beds and baths",
    "Comparing lots and year built",
    "Checking days on market and price changes",
    "Ranking the closest matches",
    "Working out the price per ft²",
    "Estimating the home's value",
  ];
  // Runs through the steps once, then alternates the last two if the wait runs long.
  const step = i < steps.length ? steps[i] : steps[steps.length - 2 + (i % 2)];
  return (
    <div aria-live="polite" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "50%", zIndex: 2, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 24px",
      background: "linear-gradient(to bottom, rgba(253,252,252,0) 0%, rgba(253,252,252,.82) 38%, rgba(253,252,252,.97) 70%, rgb(253,252,252) 100%)",
      opacity: on ? 1 : 0, transition: "opacity .5s ease" }}>
      <style>{`@keyframes csTick{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes csTextShim{from{background-position:100% 0}to{background-position:0 0}}
.cs-tick{background:linear-gradient(100deg,rgb(120,112,109) 0%,rgb(120,112,109) 38%,rgb(175,127,113) 46%,rgb(132,98,196) 52%,rgb(120,112,109) 60%,rgb(120,112,109) 100%) 0 0/300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:csTick .45s cubic-bezier(.2,.8,.2,1) both,csTextShim 1.6s linear infinite}`}</style>
      <span style={{ display: "flex", alignItems: "center", gap: 10, marginTop: "18%" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" style={{ flex: "none" }}><defs><linearGradient id="csSpark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="rgb(175,127,113)" /><stop offset="1" stopColor="rgb(132,98,196)" /></linearGradient></defs><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="url(#csSpark)" /></svg>
        <span key={i} className="cs-tick" style={{ font: "400 16px/22px var(--font-sans)", textAlign: "center" }}>{step}…</span>
      </span>
    </div>
  );
}

/** "I'll comp myself": the panel starts empty and lists the nearby candidates (closest
 *  matches first) to add one by one; added ones become cards above. The AI can still
 *  take over. */
function ManualPick({ cs }: { cs: CompsSession }) {
  const c8 = cs.candidates;
  return (
    <div className="cs-in" style={{ display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: 20, background: "rgb(247,245,244)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ font: "700 15px/20px var(--font-sans)", color: INK }}>{cs.total ? "Add more comps" : "Pick your comps"}</span>
          <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>Nearby homes, closest matches first. Add the ones you'd use.</span>
        </span>
        <button onClick={cs.letAiPick} style={{ flex: "none", display: "flex", alignItems: "center", gap: 6, height: 34, padding: "0 12px", border: "none", borderRadius: 9999, background: INK, color: "rgb(253,252,252)", font: "700 13px/16px var(--font-sans)", cursor: "pointer", whiteSpace: "nowrap" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0z" /></svg>Let AI pick
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", maxHeight: cs.total ? 260 : undefined, overflowY: "auto" }}>
        {c8.length === 0 && <span style={{ padding: "12px 0", font: "400 14px/19px var(--font-sans)", color: MUTED }}>No more homes nearby. Widen the radius to see more.</span>}
        {c8.map(c => (
          <div key={c.i} onMouseEnter={() => cs.setHoverC(c.i)} onMouseLeave={() => cs.setHoverC(null)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", boxShadow: "inset 0 -.5px 0 rgba(13,12,12,.12)" }}>
            <span style={{ flex: "none", width: 52, height: 52, borderRadius: 12, background: `url('${c.photo}') center/cover` }} />
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
              <span style={{ font: "700 14px/19px var(--font-sans)", color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.addr}</span>
              <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <span style={{ display: "inline-flex", verticalAlign: "-3px", marginRight: 6 }}><StatusBadge status={compStatus(c)} size={14} /></span>
                {compStatus(c)} · {shortPrice(c.price)} · {k(c.sqft)} ft² · {c.mi.toFixed(1)} mi · {c.score}% match
              </span>
            </span>
            <button className="btn-soft" onClick={() => cs.add(c)} style={{ flex: "none", height: 34, padding: "0 14px", font: "700 13px/16px var(--font-sans)" }}>Add</button>
          </div>
        ))}
      </div>
    </div>
  );
}
