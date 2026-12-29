"use client";
// Renovation comps tab (Figma Project Nimbus (Core) "Comps · Positive ROI · high confidence ·
// 1200" 7137:46640, section 7888:56954): "The comps behind the numbers". The property panel
// on the left (as on the ROI page), then the Comparable sales card: Today (pre-renovation
// comps) vs After the build (post-renovation comps), the post-renovation comp cards, and
// the pre-renovation box whose Get comps (like "View pre-renovation comps →") starts the
// detail panel's Get comps: review the subject, then the comps split view.
// States (Pedro, 7 Dec; his v2 "No comparable sales" scenarios, shared with the ROI tab's
// switcher through compsCase.ts): no comps at all, no renovated sales, only 1–2 renovated
// sales, a teardown no comps cover, and comps that failed to load (Try again).
// Own sale price (29 Dec sprint planning, James / Penny, BREEZY-8604): a sale price typed on the
// Upside analysis carries over: After the build is the same value as there, with what the comps
// said struck through, and the comps are matched again to that price and size. Uses no report.
import { useEffect, useMemo, useRef, useState } from "react";
import { fullPrice, type Listing } from "@/lib/fake";
import { compDetail, shortDate } from "@/lib/comps";
import { renovationOf, type RenoComp } from "@/lib/renovation";
import { StatusBadge } from "../../StatusBadge";
import { Carousel, SPARK } from "../CompsReport";
import { PropertyPanel } from "../upside/PropertyPanel";
import { ScenarioBar } from "../upside/ScenarioBar";
import { V2_SCENARIOS, initialV2Scenario, saveV2Scenario, v2ScenarioById } from "../roi2/scenarios";
import { MIN_SOLD, compsCase, dealKey, saveDeal, savedDeal, yourBuild } from "../roi2/compsCase";
import { useAiWrite } from "../aiWrite";
import "../upside.css";
import "../upside-scenarios.css";
import "../report-tabs.css";

const f = (n: number) => Math.round(n).toLocaleString("en-US");
const median = (xs: number[]) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const RADIUS_MI = 1.5;

/** No comps to show: Pedro's empty state, with the sale price to add (or edit). */
function EmptyComps({ all, own, onPrice }: { all: boolean; own?: { entered: number }; onPrice: () => void }) {
  return (
    <div className="rc-emptycomps">
      <img src="/report/no-comps.png" width={120} height={85} alt="" />
      <h3>{all ? "No similar homes have sold nearby" : "No renovated homes have sold nearby"}</h3>
      <p>
        We looked within {RADIUS_MI} miles, over the last 12 months.{" "}
        {own ? <>Your report uses the sale price you entered, ${f(own.entered)}/ft².</> : "Add the price you expect to sell for, and the report works out your return from it."}
      </p>
      <button type="button" onClick={onPrice}>{own ? "Edit sale price" : "Add a sale price"}</button>
    </div>
  );
}

export function RenovationComps({ l, onComps, onPrice, write }: {
  l: Listing; onComps: () => void;
  /** "Add a sale price": the Upside analysis, on Adjust assumptions at the sale price. */
  onPrice: () => void;
  write?: boolean;
}) {
  const r = useMemo(() => renovationOf(l), [l]);
  const [scenId, setScenId] = useState(initialV2Scenario);
  const def = v2ScenarioById(scenId);
  const cc = useMemo(() => compsCase(l, def), [l, def]);
  const scroller = useRef<HTMLDivElement>(null);
  useAiWrite(scroller, scroller, !!write, true);
  const street = l.addr.split(",")[0];
  const { pre } = r;

  // comps that failed: Try again loads them (the prototype never fails twice)
  const [retry, setRetry] = useState<"idle" | "busy" | "done">("idle");
  useEffect(() => setRetry("idle"), [scenId]);
  useEffect(() => {
    if (retry !== "busy") return;
    const t = setTimeout(() => setRetry("done"), 900);
    return () => clearTimeout(t);
  }, [retry]);
  const failed = cc.failed && retry !== "done";

  const choose = (id: string) => { setScenId(id); saveV2Scenario(id); scroller.current?.scrollTo({ top: 0 }); };

  // the sale price typed on the ROI tab, for this property and scenario: the build it leads to
  const [cleared, setCleared] = useState(0);
  const own = useMemo(() => { const b = yourBuild(l, def, savedDeal(dealKey(l, scenId)) ?? def.deal); return b && { ...b, at: { psf: b.psf, size: b.size } }; }, [l, def, scenId, cleared]);
  const dropPrice = () => { const k = dealKey(l, scenId), { C_RB: _, ...rest } = savedDeal(k) ?? def.deal ?? {}; saveDeal(k, rest); setCleared(n => n + 1); };
  const post = useMemo(() => own ? compsCase(l, def, undefined, own.at).post : cc.post, [l, def, cc, own]);
  const none = post.length === 0, preN = cc.pre;
  // what the comps say without it
  const postPpsf = median(cc.post.map(c => c.ppsf)), compsValue = Math.round(postPpsf * r.post.size);
  const over = own ? post.filter(c => c.ppsf >= own.psf).length : 0;
  const empty = <EmptyComps all={!preN} own={own} onPrice={onPrice} />;

  return (
    <div className="bz-up bz-rc" style={{ position: "relative", flex: 1, minHeight: 0, display: "flex" }}>
      <aside className="bz-up-left" aria-label="Property"><PropertyPanel l={l} /></aside>
      <div className="bz-up-col">
        <div ref={scroller} className="rp-main no-scrollbar" style={{ overflowY: "auto", overscrollBehavior: "contain" }}>
          <div className="rc-page">
            <section className="rc-hero">
              <h1>The comps behind the numbers</h1>
              <p>{!failed && none
                ? <>Comps are renovated homes that sold nearby. They set what {street} could be worth after the build.</>
                : <>What renovated homes nearby sell for, compared with what {street} is worth today. That gap is the upside behind the ROI.</>}</p>
            </section>

            {failed ? (
              <section className="rc-card">
                <h2>Comparable sales</h2>
                <div className="rc-emptycomps" role="alert">
                  <img src="/report/no-comps.png" width={120} height={85} alt="" />
                  <h3>We couldn’t load the comps</h3>
                  <p>The rest of the report is still here. Try again in a moment.</p>
                  <button type="button" onClick={() => setRetry("busy")} disabled={retry === "busy"}>{retry === "busy" ? "Loading…" : "Try again"}</button>
                </div>
              </section>
            ) : (
              <section className="rc-card">
                <h2>Comparable sales</h2>
                {none && !preN ? empty : <>
                  <div className="rc-bridge">
                    <div>
                      <p className="k">Today</p>
                      <p className="big">{preN && pre.value ? fullPrice(pre.value) : "—"}</p>
                      {preN
                        ? <>
                          <p className="sm">{preN} pre-renovation comps · ${f(pre.ppsf)}/ft²{pre.lot ? " of lot" : ""} × {f(pre.size)} ft²{pre.lot ? " lot" : ""}</p>
                          <button type="button" className="lnk" onClick={onComps}>View pre-renovation comps →</button>
                        </>
                        : <p className="sm">No pre-renovation comps nearby</p>}
                    </div>
                    <div>
                      <p className="k">After the build</p>
                      {none
                        ? <>
                          <p className="big up">{own ? fullPrice(Math.round(own.value / 1000) * 1000) : "—"}</p>
                          <p className="sm">{own ? `Your sale price: $${f(own.psf)}/ft² × ${f(own.size)} ft²` : "No post-renovation comps nearby"}</p>
                        </>
                        : own ? <>
                          <p className="big up" data-own-value="">{fullPrice(Math.round(own.value / 1000) * 1000)}</p>
                          <p className="sm"><b>Your sale price</b> · ${f(own.psf)}/ft² × {f(own.size)} ft²</p>
                          <p className="sm"><s>{fullPrice(compsValue)}</s> from the comps · ${f(postPpsf)}/ft² × {f(r.post.size)} ft²</p>
                          {Math.round(own.psf) !== Math.round(own.entered) && <p className="sm mute">You set ${f(own.entered)}/ft². {own.adu ? "It prices the new ADU; the house itself stays at its purchase price." : "That’s at today’s size: bigger homes sell for less per ft²."}</p>}
                          <span className="acts"><button type="button" className="lnk" onClick={onPrice}>Edit sale price</button><button type="button" className="lnk" onClick={dropPrice}>Use the comps’ price</button></span>
                        </>
                        : <>
                          <p className="big up">{fullPrice(Math.round(postPpsf * r.post.size))}</p>
                          <p className="sm">{post.length} sold post-renovation comp{post.length === 1 ? "" : "s"} · ${f(postPpsf)}/ft² × {f(r.post.size)} ft²</p>
                          <p className="sm mute">Median $/ft² of included sold comps</p>
                        </>}
                    </div>
                  </div>

                  <div className="rc-post">
                    <div className="hd">
                      <div>
                        <h3>Post-renovation comps</h3>
                        {!none && (own
                          ? <p>Matched again to your price. {over} of {post.length} sold for ${f(own.psf)}/ft² or more.</p>
                          : <p>Renovated homes close to {f(r.post.size)} ft² that set the after-build value.</p>)}
                      </div>
                      {!none && <span>{post.length} sold</span>}
                    </div>
                    {!none && cc.teardown && (
                      <p className="rc-fewcomps"><b>These comps don’t cover a teardown.</b> No home like a full rebuild has sold nearby, so that option has no after-build value. They back the other build sizes.</p>
                    )}
                    {!none && post.length < MIN_SOLD && (
                      <p className="rc-fewcomps">
                        <b>Only {post.length === 1 ? "one renovated home has" : `${post.length} renovated homes have`} sold nearby.</b>{" "}
                        Treat the after-build value as a range, not a price. If you know this market, you can use your own number.{" "}
                        <button type="button" onClick={onPrice}>{own ? "Edit your sale price →" : "Set your own sale price →"}</button>
                      </p>
                    )}
                    {none ? empty : <div className="grid">{post.map((c, i) => <RenoCard key={c.i} c={c} n={i + 1} of={post.length} />)}</div>}
                  </div>

                  {preN > 0 && (
                    <div className="rc-pre">
                      <div>
                        <b>Pre-renovation comps</b>
                        <p>{preN} comps used to estimate today’s value of {fullPrice(pre.value)}. Review or adjust them with Get comps.</p>
                      </div>
                      <button type="button" onClick={onComps}>Get comps <span aria-hidden="true">→</span></button>
                    </div>
                  )}
                </>}
              </section>
            )}

            <section className="rp-card rp-notice rc-notice">
              <h2>Please note</h2>
              <p>
                Development potential estimates are derived from zoning data and automated analysis. They may not
                reflect all regulations, restrictions, or site-specific conditions. This information is provided for
                informational purposes only and should not be relied upon as legal, architectural, or development
                advice. Always verify zoning and development potential with local authorities or licensed professionals.
              </p>
            </section>
          </div>
        </div>
        <ScenarioBar id={scenId} onChange={choose} list={V2_SCENARIOS} title="Comps scenarios (shared with ROI)" matrix="7888-56954" />
      </div>
    </div>
  );
}

function RenoCard({ c, n, of }: { c: RenoComp; n: number; of: number }) {
  const d = compDetail(c);
  const [hist, setHist] = useState(false);
  return (
    <article className="rc-comp">
      <Carousel photos={d.photos} h={190} radius={18}>
        <span className="match">{SPARK("currentColor")}{c.score}% Match</span>
      </Carousel>
      <div className="body">
        <h4>{c.addr}</h4>
        <p className="specs"><b>{c.beds}</b> bed <b>{c.baths}</b> bath <b>{f(c.sqft)}</b> ft² <b>{f(c.lot)}</b> /ft² lot</p>
        <div className="chips">
          <span>Built {c.year}</span>
          {(c.remodel || c.year >= 2000) && <span className="ai">{SPARK("currentColor", 10)}{c.remodel ? "Remodel" : "New build"}</span>}
          <span className="ai">{SPARK("currentColor", 10)}{c.style}</span>
        </div>
        <div className="grid3 top">
          <span><i>listed for</i>{fullPrice(d.listed)}</span>
          <span><i>sold for</i><b>{fullPrice(d.sold ?? c.price)}</b></span>
          <span className="tr">
            <span><i className={`ph ph-trend-${d.diff < 0 ? "down" : "up"}`} aria-hidden="true" /><em className={d.diff < 0 ? "dn" : "up"}>{Math.abs(d.diff)}%</em></span>
            <button type="button" aria-label="Listing history" aria-pressed={hist} onClick={() => setHist(h => !h)}><i className="ph-bold ph-clock-counter-clockwise" /></button>
          </span>
        </div>
        {hist && (
          <div className="hist">
            <span><span>Listed</span><span>{shortDate(d.listedOn)} · {fullPrice(d.listed)}</span></span>
            {d.soldOn && <span><span>Sold</span><span>{shortDate(d.soldOn)} · {fullPrice(d.sold!)}</span></span>}
          </div>
        )}
        <div className="grid3">
          <span><i>price per ft²</i>${f(c.ppsf)}</span>
          <span><i>price per ft² lot</i>{d.perLot ? `$${f(d.perLot)}` : "—"}</span>
          <span />
        </div>
        <div className="grid3">
          <span><i>listed on</i>{shortDate(d.listedOn)}</span>
          <span><i>sold on</i>{d.soldOn ? shortDate(d.soldOn) : "—"}</span>
          <span><i>DOM</i>{d.dom}</span>
        </div>
        <p className="foot"><StatusBadge status="Sold" size={16} /><b>Sold</b> {n} of {of}</p>
      </div>
    </article>
  );
}
