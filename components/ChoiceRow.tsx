"use client";
// One option in a short choice list, after Ann's mobile "Start a saved search" rows (2 Dec
// design sync): an icon tile, a title, one line, an arrow. Used where the agent picks a path,
// not a plan, so nothing here reads as pricing (no badges, no bullet lists, no big buttons):
// the comps choice (AI comps / Comp it yourself) and the saved search picker (For a buyer /
// Just an area).
const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)";

export function ChoiceRow({ icon, title, sub, onClick, tile, iconColor, children, ...rest }: {
  icon: React.ReactNode; title: string; sub: string; onClick: () => void;
  /** Icon tile background (default the warm grey); `iconColor` its glyph colour. */ tile?: string; iconColor?: string;
  /** Extra layers inside the row (the AI row's auto-run fill). */ children?: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title" | "onClick" | "children">) {
  return (
    <button {...rest} onClick={onClick} className="choice-row"
      style={{ position: "relative", overflow: "hidden", width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "12px 14px 12px 12px", border: "none", borderRadius: 16, background: "rgb(255,255,255)", boxShadow: "inset 0 0 0 1px rgba(18,18,18,.1)", cursor: "pointer", textAlign: "left" }}>
      {children}
      <span style={{ position: "relative", flex: "none", width: 44, height: 44, borderRadius: 12, background: tile || "rgb(245,240,238)", color: iconColor || "rgb(147,89,75)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</span>
      <span style={{ position: "relative", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ font: "700 15px/20px var(--font-sans)", color: INK }}>{title}</span>
        <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{sub}</span>
      </span>
      <i className="ph ph-arrow-circle-right choice-row-go" style={{ position: "relative", flex: "none", fontSize: 24, color: INK }} />
      <style>{`.choice-row{transition:background .15s ease,box-shadow .15s ease}.choice-row:hover{background:rgb(250,248,247)!important;box-shadow:inset 0 0 0 1px rgba(18,18,18,.22)!important}.choice-row .choice-row-go{transition:transform .2s cubic-bezier(.2,.8,.2,1)}.choice-row:hover .choice-row-go{transform:translateX(2px)}`}</style>
    </button>
  );
}
