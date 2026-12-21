"use client";
import { useEffect, useState } from "react";
import { isReel } from "@/lib/reel";

/** Recording mode (lib/reel.ts), read after mount so the server render and the first client render match. */
export function useReel() {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(isReel()); }, []);
  return on;
}
