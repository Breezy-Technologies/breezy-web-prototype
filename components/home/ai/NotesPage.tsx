"use client";
// AI Notes, ported from the live Breezy web app (Breezy-Technologies/breezy,
// app/(dashboard)/ai-notes/AiNotesPageClient.tsx and its components), with dummy content.
//  - Page: the tinted left panel (390 px, #F0EBEB: "AI Notes", Filter + Settings, Recordings /
//    Upcoming, date-grouped cards of rows) beside the white note panel (empty state with the
//    stats until a note is picked; then the sticky top bar with Copy / Share / ⋯, the meta row,
//    the 34 px title and Summary / Transcript).
//  - Upcoming: the calendar's meetings, "On call" badge; a meeting opens the right sheet
//    (MeetingDetailPanel inside WizardModalShell) with Join meeting and Join with AI.
//  - Ask Breezy: the "Ask AI" FAB (AskBreezyFab) opens the side panel (AskBreezyPanel +
//    AskBreezyPanelHeader + AskBreezyNotesGreeting + the assistant's PromptBar, compact).
// The gate stays the prototype's (CLAUDE.md "AI Notes and Assistant"): without a trial or plan,
// old notes and transcripts stay readable, but anything new is blocked: Join with AI opens the
// Agents Pro paywall, and Ask Breezy's input is read-only under the production usage notice
// (AssistantUsageLimitNotice) with PromptBar's "Upgrade" button. With a plan, a question gets a
// canned reply after a short "Thinking..." beat.
// The app's colours / tokens are inlined as literals (app/styles/colors.tsx, tokens.light.json).
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { paywall, useEntitlements } from "@/lib/billing";

/* ---------- Tokens (resolved from the app's colors.tsx / tokens.light.json) ---------- */
const C = {
  textPrimary: "#121212", // colors.textPrimary
  textSecondary: "#4D4745",
  textTertiary: "#81756F",
  tokPrimary: "#111010", // t.color.components.text.text_primary
  raise3: "#F0EBEB", // colors.backgroundBrandRaise3 (left panel)
  neutral: "#F9F9F9", // background_neutral
  clay500: "#DFC3BC",
  clay600: "#CEADA5",
  avatarBg: "#EDCDB3",
  avatarText: "#744D41",
  onCallBg: "#C3DAD4",
  onCallFg: "#316859",
  selected: "rgba(214,189,182,.64)",
  danger: "#c53030",
  placeholder: "#72788c",
};
const FONT = "var(--font-sans)";
const GUTTER = "max(40px, calc((100% - 700px) / 2))";

const upgrade = () => paywall.open({ kind: "offer" });

/* ---------- Dummy data ---------- */
type Src = "voice" | "zoom" | "google" | "teams" | "breezy";
type Attendee = { name: string; email: string };
type Line = [number, string, string]; // seconds from start, speaker, text
type Note = { id: string; title: string; d: number; h: number; m: number; src: Src; read: boolean; who: Attendee[]; summary: string; transcript: Line[] };

const JAMES: Attendee = { name: "James Carter", email: "james@carterhomes.com" };
const NOTES0: Note[] = [
  { id: "n1", title: "Listing consult · 1467 Occidental Blvd", d: 0, h: 10, m: 30, src: "voice", read: false,
    who: [{ name: "Dana Whitfield", email: "dana.whitfield@gmail.com" }, JAMES],
    summary: `### Meeting overview
James met Dana Whitfield at 1467 Occidental Blvd in Silver Lake to talk through listing the house this winter. Dana wants to be on the market in early February, ahead of the spring rush, and is weighing a light remodel against selling as is.

### Key points
- Target list date: the first week of February.
- Dana is open to a kitchen refresh and new floors if the numbers work.
- The last three sales on the block closed between **$1.38m and $1.52m**.
- The 2019 back addition was permitted; Dana will send the paperwork.
- She'd rather not have open houses on weekends before the 1st.

### Action items
- James: run comps and an ROI report on the light remodel by Friday.
- Dana: send the 2019 permit for the back addition.
- James: book the photographer for the week of January 20.

### Next steps
Meet again on Friday to compare selling as is with the remodel, then agree the list price.`,
    transcript: [
      [4, "James Carter", "Thanks for having me over, Dana. Let's start with your timing, you mentioned February?"],
      [11, "Dana Whitfield", "Yes, ideally before the spring rush. My sister sold in March last year and the competition was brutal."],
      [24, "James Carter", "That makes sense. For context, the last three sales on your block closed between one point three eight and one point five two."],
      [37, "Dana Whitfield", "Would a new kitchen push us to the top of that range?"],
      [43, "James Carter", "Possibly. I'll run the numbers on a light remodel, kitchen and floors, so we can compare it with selling as is."],
      [58, "Dana Whitfield", "That would help. And the addition at the back is permitted, I have the paperwork somewhere."],
      [66, "James Carter", "Perfect, send it over when you find it. Buyers will ask for it straight away."],
      [79, "Dana Whitfield", "Will do. One more thing, I'd rather avoid weekend open houses before February."],
      [86, "James Carter", "Noted. We can do a broker preview midweek instead and line up the photographer for the week of the 20th."],
    ] },
  { id: "n2", title: "Buyer call with Maya Chen", d: 0, h: 9, m: 0, src: "zoom", read: false,
    who: [{ name: "Maya Chen", email: "maya.chen@outlook.com" }, { name: "Steve Hall", email: "steve.hall@gmail.com" }, JAMES],
    summary: `### Meeting overview
First call with Maya Chen and Steve Hall, pre-approved buyers looking in Silver Lake and Echo Park.

### Key points
- Budget up to **$1.4m**, pre-approved with their lender.
- Must haves: 3 bedrooms, a yard, walking distance to the reservoir.
- Open to a fixer if the lot has room to build.
- They want to be in before the school year starts in August.

### Action items
- James: save a search for Silver Lake with alerts on.
- James: send three underbuilt lots by Thursday.
- Maya: share the lender's pre-approval letter.`,
    transcript: [
      [3, "James Carter", "Great to meet you both. Tell me what a perfect Saturday looks like in your new place."],
      [9, "Maya Chen", "Honestly, a walk round the reservoir and coffee after. We go there every weekend already."],
      [18, "Steve Hall", "And a yard. We have a dog and the apartment is getting small."],
      [26, "James Carter", "Got it. You mentioned a fixer could work if there's room to grow?"],
      [32, "Maya Chen", "Exactly. We'd rather build than overpay for a finished house."],
      [40, "James Carter", "Then I'll look for underbuilt lots under one point four. I'll send you three by Thursday."],
    ] },
  { id: "n3", title: "Open house debrief · 3016 Effie St", d: 1, h: 17, m: 15, src: "voice", read: true,
    who: [{ name: "Priya Raman", email: "priya@carterhomes.com" }, JAMES],
    summary: `### Meeting overview
Debrief with Priya after Sunday's open house at 3016 Effie St.

### Key points
- 41 groups came through, 6 asked for disclosures.
- Feedback: the price feels right; the second bathroom needs work.
- Two agents asked whether the sellers would consider a quick close.

### Action items
- Priya: follow up with the 6 groups by Monday.
- James: get a contractor quote for the second bathroom.
- James: call the sellers about lowering the price instead of repairs.`,
    transcript: [
      [2, "Priya Raman", "Busy one! Forty-one groups by my count."],
      [7, "James Carter", "And six asked for disclosures, which is a good sign."],
      [13, "Priya Raman", "The second bath came up a lot though. People liked everything else."],
      [21, "James Carter", "Let's get a quote, then the sellers can decide between fixing it and lowering the price."],
    ] },
  { id: "n4", title: "Team pipeline review", d: 2, h: 11, m: 0, src: "google", read: true,
    who: [{ name: "Priya Raman", email: "priya@carterhomes.com" }, { name: "Tom Alvarez", email: "tom@carterhomes.com" }, JAMES],
    summary: `### Meeting overview
Weekly pipeline review with Priya and Tom.

### Key points
- 4 listings in escrow, 2 closing before year end.
- Expired listings in Echo Park are the best source of new sellers this month.
- Inventory in Silver Lake is down 18% on last December.

### Action items
- Tom: call the 5 expired listings flagged on the Breezy map.
- James: prepare the January market update for the newsletter.
- Priya: update the seller CRM after Friday's calls.`,
    transcript: [
      [5, "James Carter", "Quick round first. Where are we on escrow?"],
      [10, "Priya Raman", "Four in escrow, two closing before the 31st."],
      [19, "Tom Alvarez", "The expired ones in Echo Park keep coming up on the radar."],
      [26, "James Carter", "Let's call them this week, before someone else does."],
    ] },
  { id: "n5", title: "Seller follow-up · Marisol Ortega", d: 3, h: 14, m: 45, src: "zoom", read: true,
    who: [{ name: "Marisol Ortega", email: "marisol.ortega@yahoo.com" }, JAMES],
    summary: `### Meeting overview
Follow-up with Marisol Ortega about her Echo Park duplex.

### Key points
- Marisol isn't ready to sell until spring.
- She's interested in what an ADU would add to the value.

### Action items
- James: send the Max build report for her lot.
- James: check in again mid-January.`,
    transcript: [
      [4, "Marisol Ortega", "I'm not ready yet, maybe in spring."],
      [9, "James Carter", "Understood. Would it help to see what an ADU could add first?"],
      [16, "Marisol Ortega", "Yes, actually. My neighbour built one last year."],
    ] },
  { id: "demo", title: "Welcome to Breezy AI Notes", d: 9, h: 9, m: 0, src: "breezy", read: true,
    who: [],
    summary: `### Your AI note taker
Breezy joins your calls and records your in-person meetings, then writes the summary and the transcript for you.

### What you can do
- Connect your calendar so Breezy joins your online meetings automatically.
- Record a listing appointment or an open house from the Breezy app on your iPhone.
- Ask Breezy anything about your notes: who wanted what, and what you promised.`,
    transcript: [
      [0, "Breezy", "Hi! I'm your AI note taker. I'll write the summary and the transcript of every meeting I join."],
    ] },
];

type Meeting = { id: string; title: string; start: Date; end: Date; src?: Src; location?: string; guests: string[]; description?: string };
const at = (dayOffset: number, h: number, m: number) => { const x = new Date(); x.setDate(x.getDate() + dayOffset); x.setHours(h, m, 0, 0); return x; };
function makeMeetings(): Meeting[] {
  const now = Date.now();
  const sync = new Date(now - 14 * 60000); sync.setSeconds(0, 0);
  return [
    { id: "m1", title: "Weekly team sync", start: sync, end: new Date(sync.getTime() + 45 * 60000), src: "google", guests: ["priya@carterhomes.com", "tom@carterhomes.com", "james@carterhomes.com"], description: "Pipeline, escrow updates and this week's expired listings." },
    { id: "m2", title: "Listing appointment · 2240 Lake View Ave", start: at(1, 10, 0), end: at(1, 11, 0), location: "2240 Lake View Ave", guests: ["robert.kim@gmail.com", "james@carterhomes.com"], description: "Walk-through with Robert Kim. Bring the Silver Lake market update and the comps." },
    { id: "m3", title: "Buyer tour prep · Maya Chen", start: at(1, 15, 30), end: at(1, 16, 0), src: "zoom", guests: ["maya.chen@outlook.com", "steve.hall@gmail.com", "james@carterhomes.com"], description: "Go through the three underbuilt lots before Saturday's tour." },
    { id: "m4", title: "Escrow check-in · 1767 McCollum St", start: at(2, 9, 0), end: at(2, 9, 30), src: "teams", guests: ["escrow@pacificescrow.com", "james@carterhomes.com"] },
    { id: "m5", title: "Echo Park expired listings call block", start: at(2, 13, 0), end: at(2, 14, 30), src: "google", guests: ["tom@carterhomes.com", "james@carterhomes.com"] },
  ];
}

/* ---------- Helpers (ported from AiNotesPageClient.tsx / aiNoteDisplay.ts) ---------- */
const SRC_ICON: Record<Src, string> = { voice: "/ai/src-voice.svg", zoom: "/ai/src-zoom.svg", google: "/ai/src-googlemeet.svg", teams: "/ai/src-teams.svg", breezy: "/ai/src-breezy.svg" };
const SRC_LABEL: Record<Src, string> = { voice: "Voice Note", zoom: "Zoom", google: "Google Meet", teams: "Microsoft Teams", breezy: "Breezy Note" };
const PLATFORM: Record<Src, string> = { voice: "Voice Note", zoom: "Zoom", google: "Google", teams: "Teams", breezy: "Meeting" };
const noteDate = (n: Note) => at(-n.d, n.h, n.m);
const time12 = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
function dateHeader(d: Date) {
  const t = new Date(), y = new Date(), tm = new Date(); y.setDate(t.getDate() - 1); tm.setDate(t.getDate() + 1);
  if (d.toDateString() === t.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  if (d.toDateString() === tm.toDateString()) return "Tomorrow";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}
const ordinal = (n: number) => (n >= 11 && n <= 13) ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
function detailDate(n: Note) { const d = noteDate(n); return `${d.toLocaleDateString("en-US", { month: "long" })}, ${d.getDate()}${ordinal(d.getDate())} ${d.getFullYear()} at ${time12(d)}`; }
const listSubtitle = (n: Note) => n.src === "breezy" ? "From Breezy" : `${time12(noteDate(n))} via ${SRC_LABEL[n.src]}`;
function meetingSubtitle(m: Meeting) {
  const time = time12(m.start).toLowerCase();
  if (m.location && !m.src) return `${time} at ${m.location}`;
  return `${time} via ${(m.src ? PLATFORM[m.src] : "Meeting").toLowerCase()}`;
}
const onCall = (m: Meeting) => { const n = Date.now(); return m.start.getTime() <= n && m.end.getTime() > n && !!m.src; };
function modalTime(m: Meeting) {
  const t = new Date(), tm = new Date(); tm.setDate(t.getDate() + 1);
  const prefix = m.start.toDateString() === t.toDateString() ? "Today" : m.start.toDateString() === tm.toDateString() ? "Tomorrow" : m.start.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const hm = (d: Date) => d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${prefix} from ${hm(m.start)} to ${hm(m.end)}`;
}
const firstName = (a: Attendee) => a.name.split(/\s+/)[0];
const initials = (a: Attendee) => { const [x, y] = a.name.split(/\s+/); return ((x?.[0] || "") + (y?.[0] || "")).toUpperCase(); };
const pillLabel = (as: Attendee[]) => as.length > 1 ? `${firstName(as[0])} +${as.length - 1}` : firstName(as[0]);
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
function group<T>(xs: T[], key: (x: T) => string, head: (x: T) => string) {
  const out: { key: string; header: string; items: T[] }[] = [];
  for (const x of xs) { const k = key(x); let g = out.find(o => o.key === k); if (!g) { g = { key: k, header: head(x), items: [] }; out.push(g); } g.items.push(x); }
  return out;
}

/* ---------- Icons (the app's inline SVGs; lucide where the app uses lucide-react) ---------- */
const Lucide = ({ size = 16, sw = 1.7, children }: { size?: number; sw?: number; children: React.ReactNode }) =>
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
const IX = (p: { size?: number; sw?: number }) => <Lucide {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Lucide>;
const IUsers = (p: { size?: number; sw?: number }) => <Lucide {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Lucide>;
const IVideo = (p: { size?: number; sw?: number }) => <Lucide {...p}><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" /><rect x="2" y="6" width="14" height="12" rx="2" /></Lucide>;
const IList = (p: { size?: number; sw?: number }) => <Lucide {...p}><path d="M3 12h.01" /><path d="M3 18h.01" /><path d="M3 6h.01" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M8 6h13" /></Lucide>;
const Kebab = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3.75" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="12.25" cy="8" r="1.25" /></svg>;
const Stroke = ({ children }: { children: React.ReactNode }) => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
const IRename = () => <Stroke><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></Stroke>;
const IExport = () => <Stroke><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" /><path d="M12 3v12" /><path d="M8 7l4-4 4 4" /></Stroke>;
const ITrash = () => <Stroke><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></Stroke>;
const ICopy = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13.5 2H5.5a.5.5 0 0 0-.5.5V5H2.5a.5.5 0 0 0-.5.5v8a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5V11h2.5a.5.5 0 0 0 .5-.5v-8a.5.5 0 0 0-.5-.5ZM10 13H3V6h7v7Zm3-3h-2V5.5a.5.5 0 0 0-.5-.5H6V3h7v7Z" fill="currentColor" /></svg>;
const ISend = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 2L11 13" /><path d="M22 2L15 22L11 13L2 9L22 2Z" /></svg>;
const IFunnel = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M12.5 8.5a.5.5 0 0 1-.5.5H4a.5.5 0 0 1 0-1h8a.5.5 0 0 1 .5.5ZM14.5 5h-13a.5.5 0 0 0 0 1h13a.5.5 0 0 0 0-1Zm-5 6h-3a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1Z" fill="currentColor" /></svg>;
const NEW_CHAT = "M14.3538 3.64615L12.3538 1.64615C12.3073 1.59967 12.2522 1.56279 12.1915 1.53763C12.1308 1.51246 12.0657 1.49951 12 1.49951C11.9343 1.49951 11.8692 1.51246 11.8085 1.53763C11.7478 1.56279 11.6927 1.59967 11.6462 1.64615L5.64625 7.64615C5.59983 7.69262 5.56303 7.74778 5.53793 7.80848C5.51284 7.86918 5.49995 7.93422 5.5 7.99991V9.9999C5.5 10.1325 5.55268 10.2597 5.64645 10.3535C5.74021 10.4472 5.86739 10.4999 6 10.4999H8C8.06568 10.5 8.13073 10.4871 8.19143 10.462C8.25212 10.4369 8.30728 10.4001 8.35375 10.3537L14.3538 4.35366C14.4002 4.30722 14.4371 4.25207 14.4623 4.19138C14.4874 4.13068 14.5004 4.06561 14.5004 3.99991C14.5004 3.9342 14.4874 3.86913 14.4623 3.80843C14.4371 3.74774 14.4002 3.69259 14.3538 3.64615ZM7.79313 9.4999H6.5V8.20678L10.5 4.20678L11.7931 5.49991L7.79313 9.4999ZM12.5 4.79303L11.2069 3.49991L12 2.70678L13.2931 3.99991L12.5 4.79303ZM14 7.99991V12.9999C14 13.2651 13.8946 13.5195 13.7071 13.707C13.5196 13.8945 13.2652 13.9999 13 13.9999H3C2.73478 13.9999 2.48043 13.8945 2.29289 13.707C2.10536 13.5195 2 13.2651 2 12.9999V2.9999C2 2.73469 2.10536 2.48033 2.29289 2.2928C2.48043 2.10526 2.73478 1.9999 3 1.9999H8C8.13261 1.9999 8.25979 2.05258 8.35355 2.14635C8.44732 2.24012 8.5 2.3673 8.5 2.4999C8.5 2.63251 8.44732 2.75969 8.35355 2.85346C8.25979 2.94723 8.13261 2.9999 8 2.9999H3V12.9999H13V7.99991C13 7.8673 13.0527 7.74012 13.1464 7.64635C13.2402 7.55258 13.3674 7.49991 13.5 7.49991C13.6326 7.49991 13.7598 7.55258 13.8536 7.64635C13.9473 7.74012 14 7.8673 14 7.99991Z";
const SEND_ARROW = "M10.2826 5.78309C10.2129 5.85301 10.1301 5.90849 10.0389 5.94634C9.94775 5.9842 9.85001 6.00368 9.7513 6.00368C9.65259 6.00368 9.55485 5.9842 9.46369 5.94634C9.37252 5.90849 9.28973 5.85301 9.22005 5.78309L6.00193 2.56497V11.7525C6.00193 11.9514 5.92291 12.1421 5.78226 12.2828C5.6416 12.4234 5.45084 12.5025 5.25193 12.5025C5.05301 12.5025 4.86225 12.4234 4.7216 12.2828C4.58094 12.1421 4.50193 11.9514 4.50193 11.7525V2.56497L1.28255 5.78309C1.14165 5.92399 0.950558 6.00314 0.751301 6.00314C0.552044 6.00314 0.360947 5.92399 0.220051 5.78309C0.0791548 5.6422 0 5.4511 0 5.25184C0 5.05258 0.0791548 4.86149 0.220051 4.72059L4.72005 0.220591C4.78973 0.150671 4.87252 0.0951938 4.96369 0.0573398C5.05485 0.0194858 5.15259 0 5.2513 0C5.35001 0 5.44775 0.0194858 5.53892 0.0573398C5.63008 0.0951938 5.71287 0.150671 5.78255 0.220591L10.2826 4.72059C10.3525 4.79027 10.4079 4.87306 10.4458 4.96423C10.4837 5.05539 10.5031 5.15313 10.5031 5.25184C10.5031 5.35055 10.4837 5.44829 10.4458 5.53946C10.4079 5.63062 10.3525 5.71341 10.2826 5.78309Z";
const MIC = "M5 10C5.7954 9.99917 6.55798 9.68284 7.12041 9.12041C7.68284 8.55798 7.99917 7.7954 8 7V3C8 2.20435 7.68393 1.44129 7.12132 0.87868C6.55871 0.31607 5.79565 0 5 0C4.20435 0 3.44129 0.31607 2.87868 0.87868C2.31607 1.44129 2 2.20435 2 3V7C2.00083 7.7954 2.31716 8.55798 2.87959 9.12041C3.44202 9.68284 4.2046 9.99917 5 10ZM3 3C3 2.46957 3.21071 1.96086 3.58579 1.58579C3.96086 1.21071 4.46957 1 5 1C5.53043 1 6.03914 1.21071 6.41421 1.58579C6.78929 1.96086 7 2.46957 7 3V7C7 7.53043 6.78929 8.03914 6.41421 8.41421C6.03914 8.78929 5.53043 9 5 9C4.46957 9 3.96086 8.78929 3.58579 8.41421C3.21071 8.03914 3 7.53043 3 7V3ZM5.5 11.975V14C5.5 14.1326 5.44732 14.2598 5.35355 14.3536C5.25979 14.4473 5.13261 14.5 5 14.5C4.86739 14.5 4.74021 14.4473 4.64645 14.3536C4.55268 14.2598 4.5 14.1326 4.5 14V11.975C3.26728 11.8496 2.12485 11.2715 1.29365 10.3525C0.462451 9.4336 0.00152257 8.23909 0 7C0 6.86739 0.0526785 6.74021 0.146447 6.64645C0.240215 6.55268 0.367392 6.5 0.5 6.5C0.632608 6.5 0.759785 6.55268 0.853553 6.64645C0.947321 6.74021 1 6.86739 1 7C1 8.06087 1.42143 9.07828 2.17157 9.82843C2.92172 10.5786 3.93913 11 5 11C6.06087 11 7.07828 10.5786 7.82843 9.82843C8.57857 9.07828 9 8.06087 9 7C9 6.86739 9.05268 6.74021 9.14645 6.64645C9.24021 6.55268 9.36739 6.5 9.5 6.5C9.63261 6.5 9.75979 6.55268 9.85355 6.64645C9.94732 6.74021 10 6.86739 10 7C9.99848 8.23909 9.53755 9.4336 8.70635 10.3525C7.87515 11.2715 6.73272 11.8496 5.5 11.975Z";

/** BreezyBrandMark: the two arches masked over three blurred brand circles. */
function BrandMark({ size = 38 }: { size?: number }) {
  const u = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <mask id={`${u}m`} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="5" y="9" width="27" height="20">
        <path d="M17.6676 28.2104H5.89551V15.2335C5.89551 11.9851 8.53115 9.34741 11.7796 9.34741C15.028 9.34741 17.6676 11.9851 17.6676 15.2335V28.2104ZM31.5408 28.2104H19.7687V15.2335C19.7687 11.9851 22.4064 9.34741 25.6548 9.34741C28.9032 9.34741 31.5408 11.9851 31.5408 15.2335L31.5408 28.2104Z" fill="#f5eae7" />
      </mask>
      <g mask={`url(#${u}m)`}>
        <g filter={`url(#${u}a)`}><circle cx="10.4648" cy="22.5502" r="17.5391" fill="#af7f71" /></g>
        <g filter={`url(#${u}b)`}><circle cx="25.3512" cy="11.4961" r="12.3805" fill="#e3d2cd" /></g>
        <g filter={`url(#${u}c)`}><circle cx="23.8773" cy="26.8244" r="10.9066" fill="#851b39" /></g>
      </g>
      <defs>
        <filter id={`${u}a`} x="-26.5293" y="-14.444" width="73.9883" height="73.9883" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="9.72754" /></filter>
        <filter id={`${u}b`} x="2.35884" y="-11.4963" width="45.9845" height="45.9847" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="5.30593" /></filter>
        <filter id={`${u}c`} x="-10.906" y="-7.95897" width="69.5669" height="69.5666" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="11.9383" /></filter>
      </defs>
    </svg>
  );
}

const SrcIcon = ({ src, size = 44 }: { src: Src; size?: number }) =>
  <img src={SRC_ICON[src]} alt="" aria-hidden="true" width={size} height={size} style={{ width: size, height: size, flex: `0 0 ${size}px`, display: "block" }} />;

/* ---------- Scoped CSS (hover / focus states the app sets in styled()) ---------- */
const CSS = `
@keyframes anIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes anPulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes anToast{from{opacity:0;transform:translateX(-50%) translateY(12px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
@keyframes anSweep{0%{-webkit-mask-position:150% 0;mask-position:150% 0}100%{-webkit-mask-position:-50% 0;mask-position:-50% 0}}
@keyframes anSpin{to{transform:rotate(360deg)}}
body:has([data-ai-page]) [data-create-intro],body:has([data-ai-page]) [data-journeys]{display:none!important}
[data-ai-page] *{box-sizing:border-box}
[data-ai-page] button{font-family:${FONT}}
.an-pill{display:flex;align-items:center;gap:8px;height:43px;padding:0 12px;border:none;border-radius:9999px;background:rgb(13 12 12/8%);color:${C.textPrimary};font:700 15px/20px ${FONT};cursor:pointer;flex-shrink:0;transition:background 150ms ease}
.an-pill:hover{background:rgb(13 12 12/12%)}
.an-round{width:43px;height:43px;border-radius:50%;padding:0;justify-content:center}
.an-round.on{background:${C.clay500}}.an-round.on:hover{background:${C.clay600}}
.an-subtab{flex:1;height:43px;padding:0 12px;border-radius:24px;border:none;font:700 15px/20px ${FONT};cursor:pointer;background:transparent;color:${C.textSecondary};transition:background 150ms ease,color 150ms ease}
.an-subtab.on{background:#fff;color:${C.textPrimary}}
.an-list{scrollbar-width:none}.an-list::-webkit-scrollbar{display:none}
.an-item{width:100%;display:flex;align-items:center;gap:12px;padding:16px 4px;border:none;border-radius:18px;background:transparent;cursor:pointer;text-align:left;transition:background 150ms ease}
.an-item:hover{background:rgb(0 0 0/4%)}
.an-item.sel{background:${C.selected}!important}
.an-rowwrap{position:relative}.an-rowwrap .an-item{padding-right:56px}
.an-rowmore{position:absolute;top:50%;right:12px;transform:translateY(-50%);opacity:0;pointer-events:none;transition:opacity 120ms ease}
.an-rowwrap:hover .an-rowmore,.an-rowmore.open,.an-rowmore:focus-within{opacity:1;pointer-events:auto}
.an-more{background:rgb(0 0 0/6%);border:none;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:${C.textSecondary};flex-shrink:0;padding:0}
.an-more:hover{background:rgb(0 0 0/13%);color:${C.textPrimary}}
.an-hbtn{display:flex;align-items:center;gap:7px;background:rgb(0 0 0/8%);border:none;border-radius:20px;padding:8px 16px;font:600 14px/normal ${FONT};color:${C.textPrimary};cursor:pointer;white-space:nowrap}
.an-hbtn:hover{background:rgb(0 0 0/13%)}
.an-menu{background:#fff;border-radius:12px;padding:6px;box-shadow:0 4px 24px rgb(0 0 0/12%),0 1px 4px rgb(0 0 0/6%);min-width:160px;z-index:11}
.an-mi{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;cursor:pointer;background:transparent;border:none;width:100%;font:500 14px/normal ${FONT};color:${C.textPrimary};text-align:left}
.an-mi:hover{background:rgb(0 0 0/6%)}
.an-mi.danger{color:${C.danger}}.an-mi.danger:hover{background:rgb(197 48 48/8%)}
.an-fopt{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 14px;border-radius:16px;cursor:pointer;background:transparent;border:none;width:100%;text-align:left}
.an-fopt:hover{background:rgb(0 0 0/5%)}
.an-tab{padding:10px 0;border:none;background:transparent;font:400 15px/normal ${FONT};color:${C.textSecondary};cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.an-tab:hover{color:${C.textPrimary}}.an-tab.on{color:${C.textPrimary};font-weight:600;border-bottom-color:${C.textPrimary}}
.an-scroll{scrollbar-gutter:stable both-edges}.an-scroll::-webkit-scrollbar{width:4px}.an-scroll::-webkit-scrollbar-thumb{background:rgb(0 0 0/15%);border-radius:2px}
.an-md{font-size:15px;line-height:1.65;color:${C.textPrimary}}
.an-md p{margin:8px 0}.an-md h1,.an-md h2,.an-md h3{font-weight:700;margin:33px 0 16px;color:${C.textPrimary}}
.an-md h1{font-size:18px;margin-top:0}.an-md h2{font-size:16px}.an-md h3{font-size:15px}
.an-md>*:first-child{margin-top:0}.an-md ul{margin:8px 0;padding-left:20px;list-style-type:disc}.an-md li{margin:2px 0}.an-md strong{font-weight:700}
.an-att{display:inline-flex;align-items:center;gap:4px;max-width:160px;height:24px;padding:0 8px;border:1px solid rgb(243 242 241/64%);border-radius:64px;background:rgb(13 12 12/8%);color:${C.textPrimary};font:700 12px/16px ${FONT};cursor:pointer;flex-shrink:0}
.an-att:hover{background:rgb(13 12 12/13%)}
.an-attrow{display:flex;align-items:center;gap:10px;padding:8px;min-width:0;border-radius:10px}
.an-attrow:hover{background:rgb(13 12 12/4%)}.an-attrow .em{display:none}.an-attrow:hover .em{display:block}
.an-btn{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;font-family:${FONT};font-weight:700;white-space:nowrap;cursor:pointer;transition:background 160ms ease,color 160ms ease,opacity 160ms ease,transform 120ms ease}
.an-btn:hover:not(:disabled){transform:scale(1.02)}.an-btn:active:not(:disabled){transform:scale(.98)}
.an-btn.primary{background:#111010;color:#f9f9f9}.an-btn.secondary{background:rgba(13,12,12,.08);color:#111010}
.an-btn.small{height:28px;padding:0 12px;font-size:12px;line-height:16px}
.an-btn.regular{height:40px;padding:0 16px;font-size:15px;line-height:16px}
.an-btn.large{height:48px;padding:0 20px;font-size:18px;line-height:16px}
.an-btn:disabled{cursor:default;opacity:.72}
.an-x{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;flex-shrink:0;cursor:pointer;color:#111010}
.an-mclose{background:rgb(13 12 12/8%);border:none;cursor:pointer;color:${C.textPrimary};border-radius:999px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.an-mclose:hover{background:rgb(13 12 12/14%)}
.an-cancel{background:rgb(0 0 0/8%);border:none;border-radius:20px;padding:9px 18px;font:600 14px/normal ${FONT};color:${C.textPrimary};cursor:pointer}.an-cancel:hover{background:rgb(0 0 0/14%)}
.an-ok{border:none;border-radius:20px;padding:9px 18px;font:600 14px/normal ${FONT};color:#fff;cursor:pointer}.an-ok:hover:not(:disabled){opacity:.85}.an-ok:disabled{opacity:.45;cursor:default}
.an-input:focus{border-color:rgb(0 0 0/30%)!important}
.an-ta{all:unset;align-self:stretch;width:100%;min-height:21px;max-height:200px;white-space:pre-wrap;overflow-wrap:anywhere;overflow:hidden auto;resize:none;color:#111010;font:400 15px/20px ${FONT};letter-spacing:-.3px;scrollbar-width:none}
.an-ta::placeholder{color:${C.placeholder};letter-spacing:0}
.an-shimmer{-webkit-mask-image:linear-gradient(90deg,transparent 0%,transparent 32%,rgb(0 0 0/35%) 48%,rgb(0 0 0) 62%,rgb(0 0 0) 100%);mask-image:linear-gradient(90deg,transparent 0%,transparent 32%,rgb(0 0 0/35%) 48%,rgb(0 0 0) 62%,rgb(0 0 0) 100%);-webkit-mask-size:200% 100%;mask-size:200% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;animation:anSweep 1.75s linear infinite}
`;

/* ====================== The page ====================== */
export function NotesPage({ left }: { left: number }) {
  const { planOn } = useEntitlements();
  const locked = !planOn;
  const [notes, setNotes] = useState(NOTES0);
  const [tab, setTab] = useState<"recordings" | "upcoming">("recordings");
  const [filter, setFilter] = useState<"all" | "read" | "unread">("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selId, setSelId] = useState<string | null>(null);
  const [loadingNote, setLoadingNote] = useState(false);
  const [meetings] = useState(makeMeetings);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const shown = notes.filter(n => filter === "all" ? true : filter === "read" ? n.read : !n.read);
  const noteGroups = useMemo(() => group(shown, n => n.src === "breezy" ? "demo" : noteDate(n).toDateString(), n => n.src === "breezy" ? "Demo" : dateHeader(noteDate(n))), [shown]);
  const meetingGroups = useMemo(() => group(meetings, m => m.start.toDateString(), m => dateHeader(m.start)), [meetings]);
  const sel = notes.find(n => n.id === selId) || null;

  const open = (n: Note) => {
    setMeeting(null);
    setSelId(n.id);
    if (!n.read) setNotes(ns => ns.map(x => x.id === n.id ? { ...x, read: true } : x));
    setLoadingNote(true);
    setTimeout(() => setLoadingNote(false), 260);
  };
  const rename = (id: string, title: string) => setNotes(ns => ns.map(x => x.id === id ? { ...x, title } : x));
  const remove = (id: string) => { setNotes(ns => ns.filter(x => x.id !== id)); if (selId === id) setSelId(null); setDeleted(true); setTimeout(() => setDeleted(false), 4000); };
  const hours = Math.round(notes.length * 0.9 * 10) / 10;

  return (
    <div data-ai-page="" data-ai-notes="" style={{ position: "fixed", left, top: 0, right: 0, bottom: 0, zIndex: 60, padding: "8px 8px 8px 0", background: "var(--nav-bg)", fontFamily: FONT, color: C.textPrimary, transition: "left .45s cubic-bezier(.2,.8,.2,1)", animation: "anIn .38s cubic-bezier(.2,.8,.2,1) both" }}>
      <style>{CSS}</style>
      {/* PanelOuter */}
      <div style={{ position: "relative", isolation: "isolate", display: "flex", width: "100%", height: "100%", minHeight: 0, overflow: "hidden" }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 0, background: C.raise3, borderRadius: "24px 0 0 24px", pointerEvents: "none" }} />
        {/* LeftPanel */}
        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", width: 390, flexShrink: 0, borderRadius: "24px 0 0 24px", background: C.raise3, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", background: `linear-gradient(to top, rgb(240 235 235 / 0%) 0%, ${C.raise3} 50.685%)` }}>
            <h1 style={{ margin: 0, font: `300 22px/32px ${FONT}`, color: C.textPrimary }}>AI Notes</h1>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {tab === "recordings" && (
                <div style={{ position: "relative" }}>
                  <button className={`an-pill an-round${filter !== "all" ? " on" : ""}`} aria-label="Filter recordings" aria-expanded={filterOpen} onClick={() => setFilterOpen(o => !o)}><IFunnel /></button>
                  {filterOpen && <>
                    <div onClick={() => setFilterOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
                    <div role="radiogroup" aria-label="Filter by" style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, zIndex: 11, background: "#fff", borderRadius: 20, border: "1px solid rgb(243 242 241 / 80%)", boxShadow: "0 3px 10px 0 rgb(0 0 0 / 7%)", padding: 6, width: 170, overflow: "hidden" }}>
                      <p style={{ margin: 0, padding: "6px 14px", font: `400 13px/normal ${FONT}`, color: C.textSecondary }}>Filter by</p>
                      {(["all", "read", "unread"] as const).map(v => (
                        <button key={v} role="radio" aria-checked={filter === v} className="an-fopt" onClick={() => { setFilter(v); setSelId(null); setFilterOpen(false); }}>
                          <span style={{ font: `400 14px/normal ${FONT}`, color: C.textPrimary }}>{v === "all" ? "All" : v === "read" ? "Read" : "Unread"}</span>
                          <span style={{ width: 18, height: 18, borderRadius: "50%", border: `1.5px solid ${filter === v ? C.textPrimary : C.textSecondary}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            {filter === v && <span style={{ width: 9, height: 9, borderRadius: "50%", background: C.textPrimary }} />}
                          </span>
                        </button>
                      ))}
                    </div>
                  </>}
                </div>
              )}
              <button className="an-pill" onClick={() => paywall.open({ kind: "plan", tab: "ai-note-taker" })}><i className="ph ph-sliders" style={{ fontSize: 16 }} />Settings</button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, padding: "90px 16px 0", gap: 16 }}>
            <div style={{ display: "flex", background: "rgb(13 12 12 / 4%)", borderRadius: 40, padding: 2, flexShrink: 0 }}>
              <button className={`an-subtab${tab === "recordings" ? " on" : ""}`} onClick={() => setTab("recordings")}>Recordings</button>
              <button className={`an-subtab${tab === "upcoming" ? " on" : ""}`} onClick={() => { setTab("upcoming"); setFilterOpen(false); }}>Upcoming</button>
            </div>

            <div className="an-list" style={{ flex: 1, overflowY: "auto", paddingBottom: 100, display: "flex", flexDirection: "column", gap: 16 }}>
              {tab === "recordings" && (noteGroups.length ? noteGroups.map(g => (
                <DateGroup key={g.key} header={g.header}>
                  {g.items.map(n => <NoteRow key={n.id} note={n} selected={selId === n.id} onSelect={() => open(n)} onRename={rename} onDelete={remove} />)}
                </DateGroup>
              )) : (
                <TabEmpty img="/ai/notes-pencil.png" rotated title="No recordings yet" desc={<>Once you record an in-person note or an online meeting and link your calendar to Breezy, you&apos;ll see your recordings right here!</>} />
              ))}
              {tab === "upcoming" && (meetingGroups.length ? meetingGroups.map(g => (
                <DateGroup key={g.key} header={g.header}>
                  {g.items.map(m => (
                    <button key={m.id} className={`an-item${meeting?.id === m.id ? " sel" : ""}`} onClick={() => setMeeting(m)}>
                      <SrcIcon src={m.src ?? "voice"} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.title}</p>
                        <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: meeting?.id === m.id ? C.textPrimary : C.textSecondary }}>{meetingSubtitle(m)}</p>
                      </div>
                      {onCall(m) && <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", padding: "4px 12px", borderRadius: 999, background: C.onCallBg, color: C.onCallFg, font: `400 12px/16px ${FONT}`, whiteSpace: "nowrap" }}>On call</span>}
                    </button>
                  ))}
                </DateGroup>
              )) : (
                <TabEmpty img="/ai/notes-calendar.png" title="No upcoming meeting" desc="Your next calendar event will automatically show up here. Ready for Breezy to take notes" />
              ))}
            </div>
          </div>
        </div>

        {/* RightPanel */}
        <div style={{ position: "relative", zIndex: 1, flex: 1, minWidth: 0, background: "#fff", display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 24, border: "1px solid rgb(243 242 241 / 80%)" }}>
          {loadingNote ? (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", zIndex: 1 }}>
              <p style={{ font: `400 14px/normal ${FONT}`, color: C.textSecondary, textAlign: "center", padding: "32px 16px" }}>Loading note...</p>
            </div>
          ) : sel ? (
            <NoteDetail key={sel.id} note={sel} onRename={rename} onDelete={remove} />
          ) : (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 40 }}>
              <div style={{ marginBottom: 4 }}><img src="/ai/notes-book.png" alt="" width={64} height={64} style={{ display: "block" }} /></div>
              <p style={{ margin: "0 0 12px", font: `300 26px/32px ${FONT}`, color: C.textPrimary, textAlign: "center" }}>Select a note to read</p>
              <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
                <Stat num={`${hours} Hours`} label="Time Saved" />
                <div style={{ width: 1, height: 40, background: "rgb(0 0 0 / 15%)" }} />
                <Stat num={`${notes.length} Notes`} label="Summarized" />
              </div>
            </div>
          )}
          {deleted && (
            <div role="status" style={{ position: "absolute", left: "50%", bottom: 22, transform: "translateX(-50%)", zIndex: 10, display: "inline-flex", gap: 8, padding: "8px 12px", borderRadius: 12, border: "0.5px solid rgb(13 12 12 / 16%)", background: "#1f1f1f", boxShadow: "0 3px 10px 0 rgb(0 0 0 / 7%)", animation: "anToast .2s ease", pointerEvents: "none" }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}><circle cx="8" cy="8" r="8" fill="#f9f9f9" /><path d="M11.5 5.75L7 10.25L4.5 7.75" stroke="#1f1f1f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span style={{ font: `500 14px/20px ${FONT}`, color: "#f9f9f9" }}>AI note deleted</span>
            </div>
          )}
        </div>
      </div>

      <MeetingSheet meeting={meeting} locked={locked} onClose={() => setMeeting(null)} />

      {/* Ask Breezy: the FAB, then the side panel */}
      {!askOpen && (
        <div style={{ position: "fixed", right: 28, bottom: 28, zIndex: 61, filter: "drop-shadow(0 8px 24px rgb(0 0 0 / 22%))" }}>
          <button className="an-btn primary large" aria-label="Ask AI" onClick={() => setAskOpen(true)}>
            <span aria-hidden="true" style={{ display: "inline-flex", width: 24, height: 24, flexShrink: 0 }}><BrandMark size={24} /></span>Ask AI
          </button>
        </div>
      )}
      <AskBreezyPanel open={askOpen} locked={locked} onClose={() => setAskOpen(false)} />
    </div>
  );
}

function Stat({ num, label }: { num: string; label: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ margin: "0 0 4px", font: `300 31px/40px ${FONT}`, letterSpacing: "-.5px", color: C.textPrimary }}>{num}</p>
      <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.textTertiary }}>{label}</p>
    </div>
  );
}

function DateGroup({ header, children }: { header: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <p style={{ margin: 0, font: `700 15px/20px ${FONT}`, color: C.textSecondary }}>{header}</p>
      <div style={{ display: "flex", flexDirection: "column", border: "0.5px solid rgb(13 12 12 / 16%)", borderRadius: 24, padding: 8 }}>{children}</div>
    </div>
  );
}

function TabEmpty({ img, rotated, title, desc }: { img: string; rotated?: boolean; title: string; desc: React.ReactNode }) {
  return (
    <div role="status" style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, width: "100%", padding: "16px 8px 56px" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", maxWidth: 352, gap: 12, textAlign: "center" }}>
        <div style={{ width: 80, height: 80, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <img src={img} alt="" width={80} height={80} style={{ objectFit: "contain", transform: rotated ? "rotate(-17deg)" : undefined }} />
        </div>
        <h2 style={{ margin: 0, font: `300 26px/32px ${FONT}`, color: "#8b5c4e" }}>{title}</h2>
        <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: "#4d4745" }}>{desc}</p>
      </div>
    </div>
  );
}

/* ---------- Rename / Delete (useNoteActionModals) ---------- */
function useNoteModals(note: Note, onRename: (id: string, t: string) => void, onDelete: (id: string) => void) {
  const [mode, setMode] = useState<null | "rename" | "delete">(null);
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const openRename = () => { setVal(note.title); setMode("rename"); };
  const openDelete = () => setMode("delete");
  const confirm = () => {
    if (busy) return;
    if (mode === "rename" && !val.trim()) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); if (mode === "rename") onRename(note.id, val.trim()); else onDelete(note.id); setMode(null); }, 450);
  };
  const modals = mode && (
    <div onClick={() => !busy && setMode(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgb(0 0 0 / 40%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#f7f4f2", borderRadius: 16, padding: "28px 28px 24px", width: 380, maxWidth: "calc(100vw - 32px)", boxShadow: "0 8px 40px rgb(0 0 0 / 18%)", textAlign: "left" }}>
        <p style={{ margin: "0 0 16px", font: `700 17px/normal ${FONT}`, color: C.textPrimary }}>{mode === "rename" ? "Rename note" : "Delete this AI note?"}</p>
        {mode === "rename" ? (
          <input autoFocus className="an-input" value={val} maxLength={100} placeholder="Note title" onChange={e => setVal(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") confirm(); if (e.key === "Escape" && !busy) setMode(null); }}
            style={{ width: "100%", background: "#fff", border: "1.5px solid rgb(0 0 0 / 12%)", borderRadius: 10, padding: "10px 14px", font: `400 15px/normal ${FONT}`, color: C.textPrimary, marginBottom: 20, outline: "none" }} />
        ) : (
          <p style={{ margin: "0 0 20px", font: `400 14px/1.5 ${FONT}`, color: C.textSecondary }}>The following note will be permanently deleted<br /><strong style={{ fontWeight: 700, color: C.textPrimary }}>{note.title}</strong></p>
        )}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="an-cancel" disabled={busy} onClick={() => setMode(null)}>Cancel</button>
          {mode === "rename"
            ? <button className="an-ok" style={{ background: C.textPrimary }} disabled={!val.trim() || busy} onClick={confirm}>{busy ? "Saving…" : "Save"}</button>
            : <button className="an-ok" style={{ background: C.danger }} disabled={busy} onClick={confirm}>{busy ? "Deleting…" : "Delete"}</button>}
        </div>
      </div>
    </div>
  );
  return { openRename, openDelete, modals };
}

function NoteRow({ note, selected, onSelect, onRename, onDelete }: { note: Note; selected: boolean; onSelect: () => void; onRename: (id: string, t: string) => void; onDelete: (id: string) => void }) {
  const [menu, setMenu] = useState<{ top: number; left: number } | null>(null);
  const trig = useRef<HTMLButtonElement>(null);
  const { openRename, openDelete, modals } = useNoteModals(note, onRename, onDelete);
  return (
    <div className="an-rowwrap">
      <button className={`an-item${selected ? " sel" : ""}`} onClick={onSelect}>
        <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: C.textPrimary, flexShrink: 0, opacity: note.read ? 0 : 1 }} />
        <SrcIcon src={note.src} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, font: `${note.read ? 400 : 700} 15px/20px ${FONT}`, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{note.title}</p>
          <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: selected ? C.textPrimary : C.textSecondary }}>{listSubtitle(note)}</p>
        </div>
      </button>
      <div className={`an-rowmore${menu ? " open" : ""}`}>
        <button ref={trig} className="an-more" aria-label="More options" aria-expanded={!!menu}
          onClick={() => { if (menu) return setMenu(null); const r = trig.current?.getBoundingClientRect(); if (r) setMenu({ top: r.bottom + 8, left: r.left }); }}><Kebab /></button>
        {menu && <>
          <div onClick={() => setMenu(null)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
          <div className="an-menu" style={{ position: "fixed", top: menu.top, left: menu.left }}>
            <button className="an-mi" onClick={() => { setMenu(null); openRename(); }}><IRename />Rename</button>
            <button className="an-mi danger" onClick={() => { setMenu(null); openDelete(); }}><ITrash />Delete</button>
          </div>
        </>}
      </div>
      {modals}
    </div>
  );
}

/* ---------- Summary markdown (### → h1 first, like prepareSummaryMarkdown) ---------- */
function inline(s: string) {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p);
}
function Markdown({ src }: { src: string }) {
  const lines = src.trim().replace(/^### /, "# ").split("\n");
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { const xs = list; out.push(<ul key={`u${out.length}`}>{xs.map((x, i) => <li key={i}>{inline(x)}</li>)}</ul>); list = []; } };
  lines.forEach(l => {
    if (l.startsWith("- ")) { list.push(l.slice(2)); return; }
    flush();
    if (!l.trim()) return;
    const k = `b${out.length}`;
    if (l.startsWith("# ")) out.push(<h1 key={k}>{l.slice(2)}</h1>);
    else if (l.startsWith("### ")) out.push(<h2 key={k}>{l.slice(4)}</h2>);
    else if (l.startsWith("## ")) out.push(<h2 key={k}>{l.slice(3)}</h2>);
    else out.push(<p key={k}>{inline(l)}</p>);
  });
  flush();
  return <div className="an-md">{out}</div>;
}
const plain = (md: string) => md.replace(/^#+\s*/gm, "").replace(/\*\*(.*?)\*\*/g, "$1").trim();

/* ---------- Note detail (NoteDetailPanel) ---------- */
function NoteDetail({ note, onRename, onDelete }: { note: Note; onRename: (id: string, t: string) => void; onDelete: (id: string) => void }) {
  const [tab, setTab] = useState<"summary" | "transcript">("summary");
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState<"closed" | "loading" | "ready">("closed");
  const [linkCopied, setLinkCopied] = useState(false);
  const [more, setMore] = useState(false);
  const [att, setAtt] = useState(false);
  const { openRename, openDelete, modals } = useNoteModals(note, onRename, onDelete);
  const url = `https://app.breezy.com/share/note/${note.id}-8f2c41d9`;
  const copy = () => {
    const text = tab === "summary" ? plain(note.summary) : note.transcript.map(([s, w, t]) => `${clock(s)} ${w}\n${t}`).join("\n\n");
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const openShare = () => { if (share !== "closed") return setShare("closed"); setShare("loading"); setTimeout(() => setShare(s => s === "loading" ? "ready" : s), 600); };
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
        <div className="an-scroll" style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ position: "sticky", top: 0, zIndex: 2, background: "#fff" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid rgb(0 0 0 / 8%)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
                <p style={{ flex: 1, minWidth: 0, margin: 0, font: `700 15px/20px ${FONT}`, color: C.textTertiary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{note.title}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  <button className="an-hbtn" onClick={copy}><ICopy />{copied ? "Copied!" : tab === "transcript" ? "Copy Transcript" : "Copy Summary"}</button>
                  <div style={{ position: "relative" }}>
                    <button className="an-hbtn" aria-expanded={share !== "closed"} onClick={openShare}><ISend />Share</button>
                    {share !== "closed" && <>
                      <div onClick={() => setShare("closed")} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
                      <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, zIndex: 11, width: 300, background: "#f0eded", borderRadius: 14, padding: 16, boxShadow: "0 4px 24px rgb(0 0 0 / 12%), 0 1px 4px rgb(0 0 0 / 6%)" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                          <p style={{ margin: 0, font: `600 15px/normal ${FONT}`, color: C.textPrimary }}>Share note</p>
                          <button className="an-more" style={{ width: 26, height: 26, background: "rgb(0 0 0 / 8%)" }} onClick={() => setShare("closed")} aria-label="Close"><svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M13.5 4.5L4.5 13.5M4.5 4.5L13.5 13.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgb(0 0 0 / 6%)", borderRadius: 24, padding: "6px 6px 6px 14px" }}>
                          <span style={{ flex: 1, minWidth: 0, font: `400 13px/normal ${FONT}`, color: C.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{share === "loading" ? "Generating link…" : url}</span>
                          <button className="an-ok" disabled={share !== "ready"} style={{ flexShrink: 0, background: C.textPrimary, padding: "8px 16px", fontSize: 13, fontWeight: 700 }}
                            onClick={() => { void navigator.clipboard?.writeText(url).catch(() => {}); setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000); }}>{linkCopied ? "Copied!" : "Copy link"}</button>
                        </div>
                      </div>
                    </>}
                  </div>
                  <div style={{ position: "relative" }}>
                    <button className="an-more" aria-label="More options" aria-expanded={more} onClick={() => setMore(m => !m)}><Kebab /></button>
                    {more && <>
                      <div onClick={() => setMore(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
                      <div className="an-menu" style={{ position: "absolute", top: "calc(100% + 8px)", right: 0 }}>
                        <button className="an-mi" onClick={() => { setMore(false); openRename(); }}><IRename />Rename</button>
                        <button className="an-mi" onClick={() => { setMore(false); window.print(); }}><IExport />Export to PDF</button>
                        <button className="an-mi danger" onClick={() => { setMore(false); openDelete(); }}><ITrash />Delete</button>
                      </div>
                    </>}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: `24px ${GUTTER} 0` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                {note.who.length > 0 && (
                  <div onMouseEnter={() => setAtt(true)} onMouseLeave={() => setAtt(false)} style={{ position: "relative", display: "inline-flex", paddingBottom: att ? 8 : 0, marginBottom: att ? -8 : 0 }}>
                    <button className="an-att" aria-expanded={att} aria-label="View attendees"><IUsers size={14} sw={1.8} /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pillLabel(note.who)}</span></button>
                    {att && (
                      <div style={{ position: "absolute", top: "100%", left: 0, zIndex: 11, background: "#f9f9f9", border: "0.5px solid rgb(13 12 12 / 16%)", borderRadius: 16, padding: "6px 0", overflow: "hidden", boxShadow: "0 3px 5px rgb(0 0 0 / 7%)", minWidth: 260, maxWidth: 320 }}>
                        <div style={{ maxHeight: 308, overflowY: "auto", padding: "0 8px" }}>
                          <p style={{ margin: 0, padding: 8, font: `400 12px/16px ${FONT}`, color: C.textPrimary }}>Guests</p>
                          {note.who.map(a => (
                            <div key={a.email} className="an-attrow">
                              <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.avatarBg, color: C.avatarText, display: "flex", alignItems: "center", justifyContent: "center", font: `400 10px/16px ${FONT}`, flexShrink: 0 }}>{initials(a)}</div>
                              <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                                <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</p>
                                <p className="em" style={{ margin: 0, font: `400 13px/18px ${FONT}`, color: C.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.email}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <span style={{ font: `400 14px/normal ${FONT}`, color: C.textSecondary }}>{detailDate(note)}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `400 14px/normal ${FONT}`, color: C.textSecondary }}><SrcIcon src={note.src} size={18} /><span>{SRC_LABEL[note.src]}</span></span>
              </div>
              <h2 style={{ margin: "0 0 20px", font: `700 34px/1.2 ${FONT}`, letterSpacing: "-.3px", color: C.textPrimary }}>{note.title}</h2>
            </div>
            <div style={{ display: "flex", gap: 20, borderBottom: "1px solid rgb(0 0 0 / 8%)", padding: `0 ${GUTTER}` }}>
              <button className={`an-tab${tab === "summary" ? " on" : ""}`} onClick={() => setTab("summary")}>Summary</button>
              <button className={`an-tab${tab === "transcript" ? " on" : ""}`} onClick={() => setTab("transcript")}>Transcript</button>
            </div>
          </div>
          <div style={{ padding: `24px ${GUTTER} 40px` }}>
            {tab === "summary" ? (note.summary ? <Markdown src={note.summary} /> : <Empty>No summary available yet.</Empty>) : note.transcript.length ? (
              <div style={{ font: `400 14px/1.7 ${FONT}`, color: C.textPrimary }}>
                {note.transcript.map(([s, w, t], i) => (
                  <div key={i} style={{ marginBottom: i === note.transcript.length - 1 ? 0 : 24 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, color: C.textSecondary, flexShrink: 0 }}>{clock(s)}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: C.avatarText }}>{w}</span>
                    </div>
                    <p style={{ margin: 0, color: C.textPrimary, whiteSpace: "pre-wrap" }}>{t}</p>
                  </div>
                ))}
              </div>
            ) : <Empty>No transcript available yet.</Empty>}
          </div>
        </div>
      </div>
      {modals}
    </>
  );
}
const Empty = ({ children }: { children: React.ReactNode }) => <p style={{ font: `400 14px/normal ${FONT}`, color: C.textSecondary, textAlign: "center", padding: "32px 16px" }}>{children}</p>;

/* ---------- Upcoming meeting sheet (MeetingDetailPanel in WizardModalShell, narrow) ---------- */
function MeetingSheet({ meeting, locked, onClose }: { meeting: Meeting | null; locked: boolean; onClose: () => void }) {
  const [shown, setShown] = useState<Meeting | null>(meeting);
  const [vis, setVis] = useState(false);
  const [bot, setBot] = useState<Record<string, boolean>>({});
  const [joining, setJoining] = useState(false);
  useEffect(() => {
    if (meeting) { setShown(meeting); const r = requestAnimationFrame(() => setVis(true)); return () => cancelAnimationFrame(r); }
    setVis(false); const t = setTimeout(() => setShown(null), 320); return () => clearTimeout(t);
  }, [meeting]);
  useEffect(() => { if (!meeting) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [meeting, onClose]);
  if (!shown) return null;
  const m = shown;
  const started = m.start.getTime() <= Date.now();
  const showJoin = !!m.src && m.end.getTime() > Date.now();
  const hasBot = !!bot[m.id];
  const join = () => {
    if (locked) return upgrade();
    if (joining) return;
    setJoining(true);
    setTimeout(() => { setJoining(false); setBot(b => ({ ...b, [m.id]: true })); }, 900);
  };
  const cancel = () => { setJoining(true); setTimeout(() => { setJoining(false); setBot(b => ({ ...b, [m.id]: false })); }, 600); };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1400, background: "rgb(13 12 12 / 70%)", backdropFilter: vis ? "blur(8px)" : "none", opacity: vis ? 1 : 0, transition: "opacity .3s ease, backdrop-filter .3s ease" }}>
      <div role="dialog" aria-modal="true" aria-label={m.title} onClick={e => e.stopPropagation()}
        style={{ position: "fixed", top: 8, right: 8, height: "calc(100% - 16px)", width: "min(520px, calc(100vw - 24px))", borderRadius: 28, background: "#fff", boxShadow: "-20px 0 60px rgb(0 0 0 / 14%)", display: "flex", flexDirection: "column", overflow: "hidden", transform: vis ? "none" : "translateX(calc(100% + 24px))", transition: "transform .42s cubic-bezier(.2,.8,.2,1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 20, borderBottom: "1px solid rgb(13 12 12 / 16%)", flexShrink: 0 }}>
          <h3 style={{ flex: 1, minWidth: 0, margin: 0, font: `300 22px/32px ${FONT}`, color: C.textPrimary }}>{m.title}</h3>
          <button className="an-mclose" onClick={onClose} aria-label="Close"><IX size={16} sw={1.7} /></button>
        </div>
        <div className="an-scroll" style={{ flex: 1, minWidth: 0, overflow: "hidden auto", padding: "20px 25px", display: "flex", flexDirection: "column", gap: 20, scrollbarGutter: "auto" }}>
          <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.textSecondary }}>{modalTime(m)}</p>
          {showJoin && (
            <Row icon={<IVideo size={20} sw={1.5} />}>
              <button className="an-btn secondary small" onClick={() => window.open("https://meet.google.com", "_blank")}>Join meeting</button>
            </Row>
          )}
          {m.location && <Row icon={<i className="ph ph-map-pin" style={{ fontSize: 20 }} />}><span style={{ font: `400 15px/20px ${FONT}` }}>{m.location}</span></Row>}
          {m.guests.length > 0 && (
            <Row top icon={<IUsers size={20} sw={1.5} />}>
              <p style={{ margin: "0 0 16px", font: `700 12px/16px ${FONT}`, color: C.textPrimary }}>{m.guests.length} {m.guests.length === 1 ? "guest" : "guests"}</p>
              {m.guests.slice(0, 5).map(g => (
                <div key={g} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.avatarBg, color: C.avatarText, display: "flex", alignItems: "center", justifyContent: "center", font: `600 11px/16px ${FONT}`, flexShrink: 0 }}>{g[0].toUpperCase()}</div>
                  <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.textPrimary }}>{g}</p>
                </div>
              ))}
            </Row>
          )}
          {m.description && (
            <Row top icon={<IList size={20} sw={1.5} />}>
              <p style={{ margin: "0 0 16px", font: `700 12px/16px ${FONT}`, color: C.textPrimary }}>Description</p>
              <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.textPrimary, whiteSpace: "pre-wrap" }}>{m.description}</p>
            </Row>
          )}
        </div>
        {showJoin && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, minHeight: 83, padding: 20, borderTop: "1px solid rgb(13 12 12 / 16%)", flexShrink: 0 }}>
            {hasBot && started ? (
              <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.onCallBg, color: C.onCallFg, borderRadius: 999, minHeight: 43, padding: "0 16px", font: `700 15px/20px ${FONT}` }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill={C.onCallFg} style={{ flexShrink: 0 }} aria-hidden="true"><path d="M3 21l4.5-1.3-3.2-3.2L3 21z" /><path d="M4.3 16.5l3.2 3.2 7.8-2.9c.6-.2.8-1 .3-1.5l-6.9-6.9c-.5-.5-1.3-.3-1.5.3l-2.9 7.8z" opacity="0.85" /><path d="M14 4l.7 1.4 1.5.2-1.1 1 .3 1.5L14 8.4l-1.4.7.3-1.5-1.1-1 1.5-.2L14 4z" /><path d="M19 9l.5 1 1.1.2-.8.7.2 1.1-1-.5-1 .5.2-1.1-.8-.7 1.1-.2L19 9z" /></svg>
                AI Joined the call
              </span>
            ) : hasBot ? (
              <>
                <p role="status" style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0, minHeight: 43, margin: 0, padding: "0 12px", font: `700 15px/20px ${FONT}`, color: C.textSecondary }}>AI Note taker will join the call</p>
                <button className="an-btn primary regular" disabled={joining} onClick={cancel}>{joining ? <Spinner /> : null}Cancel AI</button>
              </>
            ) : (
              <button className="an-btn primary regular" disabled={joining} onClick={join}>{joining ? <Spinner /> : null}Join with AI</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
const Spinner = () => <span aria-hidden="true" style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgb(249 249 249 / 35%)", borderTopColor: "#f9f9f9", animation: "anSpin .8s linear infinite" }} />;
function Row({ icon, top, children }: { icon: React.ReactNode; top?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 20, alignItems: top ? "flex-start" : "center", minWidth: 0 }}>
      <div style={{ display: "flex", width: 20, height: 20, color: C.textPrimary, flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

/* ---------- Ask Breezy (AskBreezyPanel + PromptBar compact + AssistantUsageLimitNotice) ---------- */
type Msg = { who: "me" | "ai"; text: string };
const reply = (q: string) => {
  const s = q.toLowerCase();
  if (s.includes("maya")) return "From your **Buyer call with Maya Chen** this morning:\n- Budget up to **$1.4m**, pre-approved.\n- 3 bedrooms, a yard, walking distance to the reservoir.\n- Open to a fixer if the lot has room to build.\n\nYou said you'd send her three underbuilt lots by Thursday.";
  if (s.includes("action") || s.includes("todo") || s.includes("promise") || s.includes("owe")) return "Here's what you promised this week:\n- **Dana Whitfield**: comps and an ROI report on the light remodel by Friday.\n- **Maya Chen**: three underbuilt lots by Thursday.\n- **Marisol Ortega**: the Max build report for her lot.\n- **3016 Effie St**: a contractor quote for the second bathroom.";
  return "From your **Listing consult · 1467 Occidental Blvd** this morning: Dana Whitfield wants to list in early February and is weighing a light remodel (kitchen and floors) against selling as is. The last three sales on her block closed between **$1.38m and $1.52m**.\n\nYou owe her comps and an ROI report by Friday.";
};
function MdLite({ text }: { text: string }) {
  const blocks = text.split("\n\n");
  return (
    <div style={{ font: `400 15px/22.5px ${FONT}`, letterSpacing: "-.3px", color: C.tokPrimary }}>
      {blocks.map((b, i) => b.split("\n").every(l => l.startsWith("- ")) ? (
        <ul key={i} style={{ margin: "8px 0", paddingLeft: 20 }}>{b.split("\n").map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
      ) : b.includes("\n- ") ? (
        <div key={i}><p style={{ margin: "8px 0" }}>{inline(b.split("\n")[0])}</p><ul style={{ margin: "8px 0", paddingLeft: 20 }}>{b.split("\n").slice(1).map((l, j) => <li key={j}>{inline(l.replace(/^- /, ""))}</li>)}</ul></div>
      ) : <p key={i} style={{ margin: "8px 0" }}>{inline(b)}</p>)}
    </div>
  );
}

function AskBreezyPanel({ open, locked, onClose }: { open: boolean; locked: boolean; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [v, setV] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [thinking, setThinking] = useState(false);
  const gen = useRef(0);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const p = (e: PointerEvent) => {
      if (e.target instanceof Node && ref.current?.contains(e.target)) return;
      // A paywall / Settings dialog over the panel (opened from Upgrade): leave the panel open.
      if (document.querySelector("[role=dialog]")) return;
      if (e.target instanceof Element && e.target.closest("a[href]")) return;
      onClose();
    };
    document.addEventListener("keydown", k); document.addEventListener("pointerdown", p);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("pointerdown", p); };
  }, [open, onClose]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs.length, thinking]);
  useEffect(() => { const el = ta.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; }, [v]);
  const send = () => {
    const t = v.trim();
    if (locked || !t || thinking) return;
    const g = gen.current;
    setMsgs(m => [...m, { who: "me", text: t }]); setV(""); setThinking(true);
    setTimeout(() => { if (g !== gen.current) return; setThinking(false); setMsgs(m => [...m, { who: "ai", text: reply(t) }]); }, 1400);
  };
  const newChat = () => { gen.current++; setMsgs([]); setV(""); setThinking(false); };
  const thread = msgs.length > 0 || thinking;
  const hasInput = v.trim().length > 0 && !locked;
  return (
    <aside ref={ref} aria-hidden={!open} inert={open ? undefined : true}
      style={{ position: "fixed", top: 12, right: 12, zIndex: 200, display: "flex", flexDirection: "column", width: "min(420px, calc(100vw - 24px))", height: "calc(100svh - 24px)", borderRadius: 24, background: C.neutral, boxShadow: "-20px 0 60px rgb(0 0 0 / 14%)", overflow: "hidden", transform: open ? "none" : "translateX(calc(100% + 24px))", transition: "transform .45s cubic-bezier(.2,.8,.2,1)", fontFamily: FONT }}>
      {/* AskBreezyPanelHeader */}
      <div style={{ display: "flex", height: 79, padding: "16px 20px", alignItems: "center", gap: 12, flexShrink: 0, width: "100%", borderBottom: "0.5px solid rgba(13,12,12,.24)" }}>
        <button className="an-x" aria-label="Close Ask Breezy" onClick={onClose}><IX size={18} sw={2} /></button>
        <span style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0, height: 32, color: C.tokPrimary, font: `700 15px/20px ${FONT}` }}>Ask Breezy</span>
        <button className="an-pill" onClick={newChat} style={{ marginLeft: "auto", color: C.tokPrimary }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d={NEW_CHAT} fill="#111010" /></svg>New chat
        </button>
      </div>
      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {thread ? (
          <div className="an-list" style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "1 0 0", overflowY: "auto", width: "100%", minHeight: 0, padding: "0 16px" }}>
            <div style={{ display: "flex", width: "100%", maxWidth: 700, padding: 20, flexDirection: "column", alignItems: "stretch", gap: 20 }}>
              {msgs.map((m, i) => m.who === "me" ? (
                <div key={i} style={{ alignSelf: "flex-end", maxWidth: "100%", padding: 12, borderRadius: "20px 20px 4px", background: "rgba(214,189,182,.64)", color: C.tokPrimary, font: `400 15px/20px ${FONT}`, whiteSpace: "pre-wrap", overflowWrap: "break-word" }}>{m.text}</div>
              ) : <div key={i} style={{ alignSelf: "stretch" }}><MdLite text={m.text} /></div>)}
              {thinking && (
                <div role="status" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <BrandMark size={23} />
                  <span style={{ position: "relative", display: "inline-block", font: `400 15px/21px ${FONT}`, letterSpacing: "-.3px" }}>
                    <span style={{ color: C.textTertiary, opacity: .72 }}>Thinking...</span>
                    <span className="an-shimmer" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, color: C.tokPrimary, pointerEvents: "none" }}>Thinking...</span>
                  </span>
                </div>
              )}
              <div ref={end} />
            </div>
          </div>
        ) : (
          // AskBreezyNotesGreeting
          <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 0, padding: "24px 16px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: "0 24px" }}>
              <span aria-hidden="true" style={{ display: "inline-flex", width: 68, height: 68, alignItems: "center", justifyContent: "center", borderRadius: 16, background: "rgb(13 12 12 / 6%)" }}><BrandMark /></span>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <h2 style={{ margin: 0, color: C.tokPrimary, textAlign: "center", font: `300 22px/32px ${FONT}` }}>Hello, James</h2>
                <p style={{ margin: 0, color: "#4d4745", textAlign: "center", font: `400 15px/20px ${FONT}` }}>Fire any questions about your AI notes</p>
              </div>
            </div>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: "100%", padding: "0 16px 20px" }}>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
            {locked && (
              // AssistantUsageLimitNotice layout="panel": a tab tucked behind the prompt card.
              <div role="status" style={{ position: "relative", alignSelf: "stretch", marginInline: "12%", marginBottom: -12, padding: "4px 8px 16px", borderRadius: "12px 12px 0 0", border: "0.5px solid #c3818f", borderBottom: "none", background: "#ebced5", color: "#851b39", font: `400 10px/16px ${FONT}`, textAlign: "center", pointerEvents: "none" }}>
                Asking Breezy about your notes needs Agents Pro
              </div>
            )}
            <div style={{ position: "relative", display: "flex", justifyContent: "center", width: "100%", zIndex: locked ? 2 : undefined, borderRadius: locked ? 16 : undefined, overflow: locked ? "hidden" : undefined }}>
              {/* PromptBar (compact) inside AssistantPromptWithDisclaimer */}
              <div style={{ display: "flex", width: "100%", flexDirection: "column", alignItems: "stretch" }}>
                <div onMouseDown={e => {
                  const t = e.target as HTMLElement;
                  if (locked && !t.closest("button, textarea")) { e.preventDefault(); upgrade(); return; }
                  if (!t.closest("button, textarea")) { e.preventDefault(); ta.current?.focus(); }
                }}
                  style={{ width: "100%", display: "flex", padding: 12, flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 8, borderRadius: 16, border: "1px solid rgba(13,12,12,.16)", background: `linear-gradient(0deg, rgba(243,242,241,.56), rgba(243,242,241,.56)), ${C.neutral}`, backdropFilter: "blur(8px)", overflow: "hidden", cursor: locked ? "pointer" : "text" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, alignSelf: "stretch", width: "100%", minHeight: 21, minWidth: 0 }}>
                    <textarea ref={ta} className="an-ta" aria-label="Message prompt" rows={1} value={v} readOnly={locked}
                      placeholder={thread ? "How can I help you today?" : "Search or Ask Breezy"}
                      onChange={e => { if (!locked) setV(e.target.value); }}
                      onClick={locked ? upgrade : undefined}
                      onKeyDown={e => { if (locked) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); upgrade(); } return; } if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                      style={{ cursor: locked ? "pointer" : "text" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", alignSelf: "stretch", width: "100%", minHeight: 24 }}>
                    <button aria-label="Voice input" disabled={locked} onClick={() => ta.current?.focus()} style={{ all: "unset", boxSizing: "border-box", cursor: locked ? "not-allowed" : "pointer", display: "flex", width: 22, height: 22, justifyContent: "center", alignItems: "center", borderRadius: "50%" }}>
                      <svg width="10" height="15" viewBox="0 0 10 15" fill="none" aria-hidden="true" style={{ transform: "translateY(3px)" }}><path d={MIC} fill="#111010" /></svg>
                    </button>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {locked && <button className="an-btn primary small" onClick={upgrade}>Upgrade</button>}
                      <button aria-label="Send" disabled={locked || !v.trim() || thinking} onClick={send}
                        style={{ all: "unset", boxSizing: "border-box", cursor: hasInput ? "pointer" : "not-allowed", display: "flex", width: 22, height: 22, justifyContent: "center", alignItems: "center", borderRadius: "50%", border: `1px solid ${hasInput ? "transparent" : "rgba(243,242,241,.64)"}`, background: hasInput ? "#111010" : "rgb(243,242,241)", color: hasInput ? "#f9f9f9" : "#111010" }}>
                        <svg width="11" height="13" viewBox="0 0 11 13" fill="none" aria-hidden="true" style={{ width: 10.5, height: 12.5 }}><path d={SEND_ARROW} fill="currentColor" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
                <p style={{ width: "100%", margin: "8px 0 0", textAlign: "center", color: C.textTertiary, font: `400 12px/16px ${FONT}` }}>Breezy is AI and can make mistakes. Check important info.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
