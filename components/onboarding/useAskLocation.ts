"use client";
// The browser's own location question (31 Dec, Jimsy: "I should automatically get asked my location
// and if I accept, it should auto initiate immediately"). Allow runs `onAllowed` at once, with no
// further press; Block or dismiss leaves the market field. Prototype: only the answer is used, the
// position is never read, and an accepted request opens the demo market (Silver Lake).
import { useCallback, useEffect, useRef, useState } from "react";

export type AskState = "idle" | "asking" | "found" | "off";

export function useAskLocation(onAllowed: () => void) {
  const [state, setState] = useState<AskState>("idle");
  const run = useRef(0); // a newer request, or a cancel, makes the older one's answer moot
  const cb = useRef(onAllowed); cb.current = onAllowed;
  const cancel = useCallback((s: AskState = "idle") => { run.current++; setState(s); }, []);
  const ask = useCallback(() => {
    const id = ++run.current;
    let answered = false;
    const answer = (yes: boolean) => {
      if (answered || run.current !== id) return;
      answered = true;
      setState(yes ? "found" : "off");
      // A beat on "Found you", then on by itself.
      if (yes) setTimeout(() => { if (run.current === id) cb.current(); }, 800);
    };
    setState("asking");
    if (!navigator.geolocation) { answer(false); return; }
    // The permission change arrives as soon as Allow is pressed; a position fix can take seconds.
    navigator.permissions?.query({ name: "geolocation" }).then(p => {
      const look = () => { if (p.state === "granted") answer(true); else if (p.state === "denied") answer(false); };
      look(); p.onchange = look;
    }).catch(() => {});
    // Code 1 = refused or dismissed. Any other error means it was allowed but no fix came.
    navigator.geolocation.getCurrentPosition(() => answer(true), e => answer(e.code !== 1), { timeout: 8000, maximumAge: Infinity });
  }, []);
  useEffect(() => () => { run.current++; }, []);
  return { state, ask, cancel };
}
