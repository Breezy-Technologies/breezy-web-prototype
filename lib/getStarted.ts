"use client";
// "Make Breezy yours" (18 Nov, the mobile activation wizard brought to web): four quick
// things, each worth 10 owner-contact credits, plus a 5-credit bonus for all four. A task
// is earned whenever it's done (guided or not): a saved buyer search, an owner contacted,
// a first comps report, a Max build looked at. `tour` is the guided version in progress
// (coach marks, components/home/GetStarted.tsx); its stage moves with the app
// (app/home/page.tsx). Progress lives in sessionStorage (`bz-get-started`; 25 Nov: every new
// visit starts at 0 / 4, as a first-time user); earned credits
// go into the mock billing state as contact credits.
import { useSyncExternalStore } from "react";
import { billing } from "./billing";
import { isReel } from "./reel";

export type Task = "buyer" | "contact" | "comps" | "underbuilt";
export type Stage =
  | "create" | "search"          // Create → item → the search step (underbuilt / comps)
  | "wizard"                     // buyer: the buyer-first wizard (BuyerWizard) is its own guide
  | "filters" | "home" | "homeview" | "save" // buyer: criteria, open a home and look at it, then Save search
  | "pick" | "maxbuild"          // underbuilt: open a lot, see its Max build; contact: open a listing
  | "run"                        // comps: Get comps → review → Run comps
  | "contact";                   // contact: Contact owner

export type TaskMeta = { k: Task; title: string; desc: string; icon: string; color: string; tint: string; create?: string };
// Icons and colours follow the signal pin families (lib/pinColors.ts): alerts blue,
// owner green, comps purple, underbuilt yellow.
export const TASKS: TaskMeta[] = [
  { k: "buyer", title: "Set up a buyer search", desc: "Get alerted to new matches for a client", icon: "ph-bell-simple-ringing", color: "rgb(44,136,181)", tint: "rgb(230,241,247)", create: "Buyer search" },
  { k: "contact", title: "Contact an owner", desc: "Reveal an owner's phone, email and address", icon: "ph-address-book", color: "rgb(70,155,112)", tint: "rgb(229,243,236)" },
  { k: "comps", title: "Run your first comp", desc: "Price a home in under a minute", icon: "ph-files", color: "rgb(105,76,113)", tint: "rgb(242,235,244)", create: "Comps" },
  { k: "underbuilt", title: "Find underbuilt lots", desc: "Spot lots with room to build more", icon: "ph-hammer", color: "rgb(173,116,10)", tint: "rgb(250,242,224)", create: "Underbuilt" },
];
export const taskMeta = (k: Task) => TASKS.find(t => t.k === k)!;
export const PER_TASK = 10, BONUS = 5, TOTAL = TASKS.length * PER_TASK;
export const taskOf = (createKey: string) => TASKS.find(t => t.create === createKey)?.k;

/** The iPhone checklist's 5th task (Figma "Mobile → Web journeys", J1): "Open Breezy on your
 *  computer · Full-size map · +5 owner contacts". Earned on web by logging in with the QR
 *  (any journey, lib/handoff/journeys.ts); shown done at the top of the web checklist. */
export const DESKTOP_CREDITS = 5;
/** The reward system (owner contacts earned for tasks and for opening the web): off for now
 *  (17 Dec, William's toolbar comment and the 16 Dec design sync: "remove the reward system for
 *  the time being"). Off, nothing is earned or shown; the tasks and their guides stay.
 *  Dev menu → Onboarding & activation → Rewards: show / hide (session, reloads the page). */
export const REWARDS_KEY = "bz-rewards";
export const REWARDS = typeof window !== "undefined" && (() => { try { return sessionStorage.getItem(REWARDS_KEY) === "1"; } catch { return false; } })();
export type Earned = { task: Task | "bonus"; credits: number; at: number };
type State = { done: Task[]; tour: { task: Task; stage: Stage } | null; open: boolean; last: Earned | null; desktop: boolean };
const KEY = "bz-get-started";
let state: State = { done: [], tour: null, open: false, last: null, desktop: false };
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { localStorage.removeItem(KEY); const s = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (s && Array.isArray(s.done)) state = { ...state, done: s.done, desktop: !!s.desktop }; } catch {}
}
function set(next: Partial<State>) {
  // Recording mode (lib/reel.ts): no guided overlay, checklist panel or "Nice work" toast in frame.
  if (isReel()) next = { ...next, tour: null, open: false, last: null };
  state = { ...state, ...next };
  try { sessionStorage.setItem(KEY, JSON.stringify({ done: state.done, desktop: state.desktop })); } catch {}
  subs.forEach(f => f());
}
const snap = () => { load(); return state; };
const SERVER: State = { done: [], tour: null, open: false, last: null, desktop: false };

function addContacts(n: number) {
  if (!REWARDS) return;
  const s = billing.get();
  billing.set({ credits: { ...s.credits, contacts: s.credits.contacts + n } });
}

export const getStarted = {
  get: snap,
  /** Open / close the checklist. */
  show(open = true) { set({ open }); },
  /** Start (or move) the guided version of a task. `again`: run it even once earned (the
   *  buyer search guide is how every buyer search is set up, 27 Nov). */
  go(task: Task, stage: Stage, again = false) { if (!again && snap().done.includes(task)) return set({ tour: null }); set({ tour: { task, stage }, open: false }); },
  /** Move the tour on, only if it's on `task` (and, when given, at one of `from`). */
  step(task: Task, stage: Stage, from?: Stage[]) {
    const t = snap().tour;
    if (t && t.task === task && (!from || from.includes(t.stage)) && t.stage !== stage) set({ tour: { task, stage } });
  },
  end() { if (snap().tour) set({ tour: null }); },
  /** A task was done: 10 contact credits (once), and the bonus with the fourth. */
  complete(task: Task) {
    const s = snap();
    if (s.done.includes(task)) { if (s.tour?.task === task) set({ tour: null }); return; }
    const done = [...s.done, task];
    addContacts(PER_TASK);
    const all = done.length === TASKS.length;
    if (all) addContacts(BONUS);
    set({ done, tour: s.tour?.task === task ? null : s.tour, last: { task: all ? "bonus" : task, credits: all ? PER_TASK + BONUS : PER_TASK, at: Date.now() } });
  },
  dismissToast() { set({ last: null }); },
  /** Logged in on the computer with the iPhone: the phone checklist's 5th task, once. */
  earnDesktop() { if (snap().desktop) return false; addContacts(DESKTOP_CREDITS); set({ desktop: true }); return true; },
  reset() { set({ done: [], tour: null, last: null, desktop: false }); },
};

export function useGetStarted() {
  const s = useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, snap, () => SERVER);
  const next = TASKS.find(t => !s.done.includes(t.k)) || null;
  return { ...s, n: s.done.length, all: s.done.length === TASKS.length, next, isDone: (t: Task) => s.done.includes(t) };
}
