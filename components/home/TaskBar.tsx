"use client";
// Progress for the Create flows that run on the map (agent feedback, 23 Nov: "show a progress
// indicator, allow Back and Cancel"; from the Agent-feedback branch, on main 23 Dec). A slim bar
// at the bottom of the map (the guide's callouts use the top) names the flow, numbers its steps and offers Back / Cancel. On main the
// steps follow the guide (lib/getStarted.ts: Create → task → stage), so the bar reads the guide's
// stage instead of keeping its own; the guide's callouts already carry the hints.
//   Buyer search          Buyer → Location → Criteria → Look at a home → Save  (Just an area: no Buyer step)
//   Underbuilt search     Area → Pick a lot → Max build
//   Comps report          Address → Get comps
import type { Stage, Task } from "@/lib/getStarted";

type Flow = { title: string; steps: string[]; at: Partial<Record<Stage, number>> };
const FLOWS: Partial<Record<Task, Flow>> = {
  buyer: { title: "New buyer search", steps: ["Buyer", "Location", "Criteria", "Look at a home", "Save"], at: { wizard: 0, search: 1, filters: 2, home: 3, homeview: 3, save: 4 } },
  underbuilt: { title: "New underbuilt search", steps: ["Area", "Pick a lot", "Max build"], at: { search: 0, pick: 1, maxbuild: 2 } },
  comps: { title: "New comps report", steps: ["Address", "Get comps"], at: { search: 0, run: 1 } },
};
const AREA: Flow = { title: "New area search", steps: ["Location", "Criteria", "Look at a home", "Save"], at: { search: 0, filters: 1, home: 2, homeview: 2, save: 3 } };

/** The flow and step the guide is on, or null when no Create flow is running. */
export function taskStep(tour: { task: Task; stage: Stage } | null, areaOnly: boolean) {
  if (!tour) return null;
  const f = tour.task === "buyer" && areaOnly ? AREA : FLOWS[tour.task];
  const i = f?.at[tour.stage];
  return f && i != null ? { f, i } : null;
}

export function TaskBar({ tour, areaOnly, left, bottom = 24, onBack, onCancel }: { tour: { task: Task; stage: Stage } | null; areaOnly: boolean; left: number; bottom?: number; onBack?: () => void; onCancel: () => void }) {
  const r = taskStep(tour, areaOnly);
  if (!r) return null;
  const { f, i: step } = r;
  return (
    // Centred over the map by a full-width row (the entrance animation owns the bar's transform).
    <div style={{ position: "fixed", bottom, left, right: 0, zIndex: 905, display: "flex", justifyContent: "center", padding: "0 16px", pointerEvents: "none" }}>
    <div role="status" data-taskbar="" style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 6px 6px 16px", borderRadius: 9999, background: "rgb(253,252,252)", boxShadow: "0 0 0 1px rgba(13,12,12,.1),0 10px 28px rgba(30,18,12,.16)", pointerEvents: "auto", animation: "fadeIn .25s ease both", maxWidth: "100%", minWidth: 0 }}>
      <span style={{ flex: "none", font: "700 14px/18px var(--font-sans)", color: "var(--ink)", whiteSpace: "nowrap" }}>{f.title}</span>
      <span style={{ flex: "none", width: 1, height: 20, background: "rgba(13,12,12,.12)" }} />
      <ol aria-label="Progress" className="no-scrollbar" style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, padding: 0, listStyle: "none", minWidth: 0, overflowX: "auto" }}>
        {f.steps.map((s, i) => {
          const done = i < step, cur = i === step;
          return (
            <li key={s} aria-current={cur ? "step" : undefined} style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
              {i > 0 && <span style={{ width: 14, height: 1.5, background: done || cur ? "var(--ink)" : "rgba(13,12,12,.16)" }} />}
              <span style={{ width: 20, height: 20, borderRadius: 9999, display: "flex", alignItems: "center", justifyContent: "center", font: "700 11px/1 var(--font-sans)", background: done || cur ? "var(--ink)" : "rgba(13,12,12,.08)", color: done || cur ? "var(--paper)" : "rgb(98,90,89)" }}>
                {done ? <i className="ph-bold ph-check" style={{ fontSize: 11 }} /> : i + 1}
              </span>
              <span style={{ font: `${cur ? 700 : 400} 13px/18px var(--font-sans)`, color: cur || done ? "var(--ink)" : "rgb(98,90,89)" }}>{s}</span>
            </li>
          );
        })}
      </ol>
      <span style={{ flex: "none", display: "flex", gap: 4 }}>
        {onBack && step > 0 && <button onClick={onBack} className="btn-soft" style={{ height: 32, padding: "0 12px", font: "700 13px/18px var(--font-sans)" }}>Back</button>}
        <button onClick={onCancel} className="btn-ghost" style={{ height: 32, padding: "0 12px", font: "700 13px/18px var(--font-sans)" }}>Cancel</button>
      </span>
    </div>
    </div>
  );
}
