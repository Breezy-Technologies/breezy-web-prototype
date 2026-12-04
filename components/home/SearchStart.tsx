"use client";
// "Start a saved search" (2 Dec design sync; Ann's mobile picker, activation-ab "Create new"):
// James wanted a clear split between a search for a buyer and one for an area. Create → Buyer
// search opens this first: For a buyer → the buyer modal (BuyerWizard contactOnly), then the
// guide on the map; Just an area → straight to the search field, the same guide without a
// buyer, ending on Save search.
import { useEffect } from "react";
import { ChoiceRow } from "../ChoiceRow";

const INK = "rgb(18,18,18)";

export function SearchStart({ onBuyer, onArea, onClose }: { onBuyer: () => void; onArea: () => void; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  return (
    <div onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 120, background: "rgba(18,15,14,.42)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="Start a saved search" data-tour="search-start"
        style={{ width: 440, maxWidth: "100%", display: "flex", flexDirection: "column", gap: 16, padding: "20px 20px 20px", boxSizing: "border-box", borderRadius: 24, background: "rgb(253,252,252)", boxShadow: "0 24px 64px rgba(30,18,12,.28)", animation: "hvPop .28s cubic-bezier(.2,.8,.2,1) both" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, paddingLeft: 4 }}>
          <span style={{ flex: 1, font: "700 17px/22px var(--font-sans)", color: INK }}>Start a saved search</span>
          <button onClick={onClose} title="Close" className="sv-grey" style={{ width: 32, height: 32, border: "none", borderRadius: 9999, background: "rgba(13,12,12,.05)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-x" style={{ fontSize: 16, color: INK }} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <ChoiceRow autoFocus onClick={onBuyer} icon={<i className="ph ph-user-circle-plus" />} title="For a buyer" sub="Set their area and criteria" />
          <ChoiceRow onClick={onArea} icon={<i className="ph ph-map-pin-area" />} title="Just an area" sub="Watch a neighborhood for new matches" />
        </div>
      </div>
    </div>
  );
}
