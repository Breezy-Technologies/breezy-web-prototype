"use client";
// The saved versions of an ROI report (lib/roiVersions.ts), in a slim bar over the analysis.
// It stays away until it has something to say: an assumption changed, a version saved, or a
// saved report opened from Reports (read-only there, edited on the property: Julia, 16 Dec).
import { useEffect, useRef, useState } from "react";
import { shortPrice } from "@/lib/fake";
import type { RoiVersion } from "@/lib/roiVersions";
import { readJourney, writeJourney } from "@/lib/protoJourneys";

const INK = "rgb(17,16,16)", MUTED = "rgb(98,90,89)", CLAY = "rgb(147,89,75)";
const day = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const versionResult = (v: { profit?: number; pct?: number }) =>
  v.profit === undefined || v.pct === undefined ? "Needs a sale price"
    : `${v.profit < 0 ? `-${shortPrice(-v.profit)} loss` : `${shortPrice(v.profit)} profit`} · ${v.pct}% ROI`;
const btn: React.CSSProperties = { flex: "none", height: 36, padding: "0 16px", border: "none", borderRadius: 9999, font: "700 14px/18px var(--font-sans)", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 7 };
const dark: React.CSSProperties = { ...btn, background: INK, color: "rgb(253,252,252)" };
const soft: React.CSSProperties = { ...btn, background: "rgb(245,240,238)", color: INK };

export function VersionBar({ versions, base, active, changes, readOnly, naming, onNamed, onPick, onSave, onSaveNew, onRevert, onRename, onRemove, onEdit }: {
  versions: RoiVersion[];
  /** Breezy's own estimate for the property. */
  base: { profit?: number; pct?: number };
  /** The version shown; null: Breezy's estimate. */
  active: RoiVersion | null;
  /** Assumptions changed since `active`. */
  changes: number;
  /** Opened from Reports: look, compare, but edit on the property. */
  readOnly?: boolean;
  /** Just saved: its name is ready to be typed over. */
  naming: string | null; onNamed: () => void;
  onPick: (id: string | null) => void;
  onSave: () => void; onSaveNew: () => void; onRevert: () => void;
  onRename: (id: string, name: string) => void; onRemove: (id: string) => void;
  onEdit?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const editing = active && (naming === active.id || renaming === active.id) ? active : null;
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); } };
    const d = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", k, true); window.addEventListener("pointerdown", d, true);
    return () => { window.removeEventListener("keydown", k, true); window.removeEventListener("pointerdown", d, true); };
  }, [open]);
  useEffect(() => { if (!open) setSure(null); }, [open]);

  // The prototype's Journeys panel sits where the save buttons are: fold it while the bar shows.
  const shown = versions.length > 0 || changes > 0 || !!readOnly;
  useEffect(() => { if (!shown) return; const j = readJourney(); if (j.open) writeJourney({ ...j, open: false }); }, [shown]);

  if (!shown) return null;
  const endName = (v: RoiVersion, t: string) => { const n = t.trim(); if (n && n !== v.name) onRename(v.id, n); setRenaming(null); onNamed(); };
  const row = (id: string | null, name: string, sub: string) => {
    const on = (active?.id ?? null) === id;
    return (
      <div key={id ?? "base"} className="vb-row" style={{ display: "flex", alignItems: "center", gap: 4, borderRadius: 10 }}>
        <button role="menuitemradio" aria-checked={on} onClick={() => { onPick(id); setOpen(false); }}
          style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 8px 10px", border: "none", background: "none", cursor: "pointer", textAlign: "left" }}>
          <i className="ph-bold ph-check" style={{ flex: "none", fontSize: 14, color: INK, opacity: on ? 1 : 0 }} />
          <span style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
            <span style={{ font: "700 14px/19px var(--font-sans)", color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
            <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED, whiteSpace: "nowrap" }}>{sub}</span>
          </span>
        </button>
        {id && !readOnly && (sure === id
          ? <button onClick={() => { onRemove(id); setSure(null); }} style={{ ...btn, height: 30, padding: "0 12px", marginRight: 6, fontSize: 13, background: "rgb(195,65,55)", color: "#fff" }}>Delete</button>
          : <span className="vb-act" style={{ flex: "none", display: "flex", paddingRight: 4 }}>
              <button title="Rename" aria-label={`Rename ${name}`} onClick={() => { onPick(id); setRenaming(id); setOpen(false); }} style={{ width: 30, height: 30, border: "none", background: "none", cursor: "pointer", color: MUTED }}><i className="ph-bold ph-pencil-simple" style={{ fontSize: 14 }} /></button>
              <button title="Delete" aria-label={`Delete ${name}`} onClick={() => setSure(id)} style={{ width: 30, height: 30, border: "none", background: "none", cursor: "pointer", color: MUTED }}><i className="ph-bold ph-trash" style={{ fontSize: 14 }} /></button>
            </span>)}
      </div>
    );
  };

  return (
    <div data-roi-versions="" style={{ position: "relative", zIndex: 6, flex: "none", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px 12px", minHeight: 56, boxSizing: "border-box", padding: "10px 20px", background: "#FDFCFC", boxShadow: "inset 0 -1px 0 rgba(13,12,12,.07)", animation: "fadeIn .25s ease both" }}>
      <style>{`.vb-row:hover{background:rgba(13,12,12,.05)}.vb-act{opacity:0}.vb-row:hover .vb-act,.vb-act:focus-within{opacity:1}`}</style>
      <div ref={box} style={{ position: "relative", minWidth: 0 }}>
        {editing
          ? <input key={editing.id} aria-label="Version name" autoFocus defaultValue={editing.name} maxLength={48} onFocus={e => e.currentTarget.select()}
              onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.currentTarget.value = editing.name; e.currentTarget.blur(); } }}
              onBlur={e => endName(editing, e.currentTarget.value)}
              style={{ width: 260, height: 36, padding: "0 14px", boxSizing: "border-box", border: "none", outline: "none", borderRadius: 9999, background: "#fff", boxShadow: `inset 0 0 0 1.5px ${INK}`, font: "700 14px/18px var(--font-sans)", color: INK }} />
          : <button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)} style={{ ...btn, maxWidth: 320, padding: "0 12px 0 14px", background: "#fff", color: INK, boxShadow: "inset 0 0 0 1px rgba(13,12,12,.16)" }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{active?.name ?? "Breezy's estimate"}</span>
              <i className="ph-bold ph-caret-down" style={{ flex: "none", fontSize: 12 }} />
            </button>}
        {open && (
          <div role="menu" aria-label="Versions of this report" style={{ position: "absolute", left: 0, top: 42, width: 330, maxHeight: 380, overflowY: "auto", padding: 6, borderRadius: 16, background: "rgb(253,252,252)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.1),0 12px 32px rgba(24,14,10,.16)", animation: "panelDrop .18s cubic-bezier(.2,.8,.2,1) both" }}>
            {changes > 0 && <span style={{ display: "block", padding: "8px 10px 6px", font: "400 13px/18px var(--font-sans)", color: CLAY }}>Switching drops your {changes} unsaved change{changes === 1 ? "" : "s"}.</span>}
            {row(null, "Breezy's estimate", versionResult(base))}
            {versions.length > 0 && <span style={{ display: "block", height: 1, margin: "6px 10px", background: "rgba(13,12,12,.08)" }} />}
            {versions.map(v => row(v.id, v.name, `${versionResult(v)} · ${day(v.at)}`))}
          </div>
        )}
      </div>
      <span role="status" style={{ flex: 1, minWidth: 120, font: "400 14px/19px var(--font-sans)", color: changes && !readOnly ? CLAY : MUTED }}>
        {readOnly ? (active ? `Saved ${day(active.at)}` : "Original numbers")
          : changes ? `${changes} change${changes === 1 ? "" : "s"} not saved` : active ? `Saved ${day(active.at)}` : "Original numbers"}
      </span>
      {readOnly
        ? onEdit && <button onClick={onEdit} style={dark}><i className="ph-bold ph-pencil-simple" style={{ fontSize: 14 }} />Edit on the property</button>
        : changes > 0 && <span style={{ display: "flex", gap: 8 }}>
            <button onClick={onRevert} style={{ ...soft, background: "none" }}>Undo changes</button>
            {active && <button onClick={onSaveNew} style={soft}>Save as new</button>}
            <button onClick={onSave} style={dark}>{active ? "Save changes" : "Save version"}</button>
          </span>}
    </div>
  );
}
