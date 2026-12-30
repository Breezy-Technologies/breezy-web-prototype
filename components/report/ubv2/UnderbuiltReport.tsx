"use client";
// Build guidelines = Pedro's Underbuilt v2 report (30 Dec; Figma "Project Nimbus (Core)"
// 9624:98058, his preview of 21 Dec). His sections, drawers and maps run from ./pedro; this
// file is the host: the property panel on the left, the open home as the "live" scenario
// (./live.ts), Get Comps → the detail panel's Get comps, the AI-writing reveal, and his 31
// sample reports in the scenario switcher (/home?report=ub&scenario=<key>).
// Without a Mapbox token (or offline) his drawn views stand in for the maps.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Listing } from "@/lib/fake";
import { useMapCtx } from "@/components/map/MapProvider";
import { PropertyPanel } from "../upside/PropertyPanel";
import { ScenarioBar } from "../upside/ScenarioBar";
import { useAiWrite } from "../aiWrite";
import "../upside.css";
import "../upside-scenarios.css";
import "../report-tabs.css";
import "./pedro/underbuilt.css";
import "./host.css";
import { liveScenario, loadFootprints } from "./live";
import { n as ALL } from "./pedro/model";
import { t as usePage, u as Ctx } from "./pedro/maps";
import { CodeModal, Cannot, Glossary, Measures, Next, Options, Overview, Rail, RuleDrawer, Rules, Sources, Words } from "./pedro/sections";

const KEY = "bz-ub2-scenario";
const SAMPLES = ALL.filter(s => s.key !== "live");
const LIST = [{ id: "live", group: "Live", label: "This property's own figures" }, ...SAMPLES.map(s => ({ id: s.key, group: s.group, label: s.label }))];
const known = (id: string | null) => (id && LIST.some(s => s.id === id) ? id : null);
function initial() {
  const q = new URLSearchParams(window.location.search);
  let kept: string | null = null;
  try { kept = sessionStorage.getItem(KEY); } catch {}
  return (q.get("report") === "ub" && known(q.get("scenario"))) || known(kept) || "live";
}

type Props = { l: Listing; onComps: () => void; write?: boolean };

export default function UnderbuiltReport({ l, onComps, write }: Props) {
  const [id, setId] = useState(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => { let on = true; loadFootprints().then(() => on && setReady(true)); return () => { on = false; }; }, []);
  const scenario = useMemo(() => (id === "live" ? (ready ? liveScenario(l) : null) : SAMPLES.find(s => s.key === id)!), [id, l, ready]);
  const choose = (k: string) => { setId(k); try { sessionStorage.setItem(KEY, k); } catch {} };
  return (
    <div className="bz-up bz-bg" style={{ position: "relative", flex: 1, minHeight: 0, display: "flex" }}>
      <aside className="bz-up-left" aria-label="Property"><PropertyPanel l={l} /></aside>
      <div className="bz-up-col">
        {scenario && <Page key={id + ":" + l.id} scenario={scenario} onComps={onComps} write={!!write && id === "live"} />}
        <ScenarioBar id={id} onChange={choose} list={LIST} title="Underbuilt scenarios" matrix="9624-98058" />
      </div>
    </div>
  );
}

function Page({ scenario, onComps, write }: { scenario: (typeof ALL)[number]; onComps: () => void; write: boolean }) {
  const { offline } = useMapCtx();
  const v = usePage(scenario.index, () => {});
  const body = useRef<HTMLDivElement>(null);
  useAiWrite(body, body, write, true);
  const live = scenario.key === "live";
  const ctx = useMemo(() => ({ kind: offline ? "illus" : "map", scenario, bands: "la", setBands: () => {} }), [offline, scenario]);

  // Escape closes what is open in the report first, not the report itself.
  const top = v.codeModal?.open ? v.codeModal.close : v.srcModal?.open ? v.srcModal.close : v.gloss?.open ? v.gloss.close : v.mInfo?.open ? v.mInfo.close : v.dopt?.full ? v.dopt.toggleFull : null;
  const close = useRef(top);
  close.current = top;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !close.current) return;
      e.preventDefault(); e.stopImmediatePropagation(); close.current();
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, []);

  // His links are placeholders ("#"): Get Comps opens ours, the rest stay put.
  const click = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a,button");
    if (a?.getAttribute("href") === "#") e.preventDefault();
    if (/^get comps$/i.test(a?.textContent?.trim() ?? "")) { e.preventDefault(); onComps(); }
  };
  const page = { ...v, draft: { show: false, title: "", items: [] } }; // his internal draft notes

  return (
    <Ctx.Provider value={ctx}>
      <div className="ubr bz-ubr" onClickCapture={click}>
        <section className="rcard" aria-label="Underbuilt report">
          <div className="rc-body no-scrollbar" id="r-body" ref={body} onScroll={v.shell?.onRScroll}>
            <main style={{ maxWidth: v.bdShell?.mainMax }}>
              {!live && <p className="bz-sample">Sample report · {scenario.data?.side?.addr ?? "418 Wren Hollow Ln, Larchmere Township, NJ 08799"}</p>}
              <Overview v={page} />
              <Options v={page} />
              {!page.showOptions && <Measures v={page} />}
              <Rules v={page} />
              <Cannot v={page} />
              <Next v={page} />
              <Words v={page} />
            </main>
          </div>
          <Rail v={page} />
        </section>
      </div>
      {createPortal(
        <div className="ubr bz-ubr-over" onClickCapture={click}><RuleDrawer v={page} /><CodeModal v={page} /><Sources v={page} /><Glossary v={page} /></div>, document.body)}
    </Ctx.Provider>
  );
}
