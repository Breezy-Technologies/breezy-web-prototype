"use client";
// The Assistant page, ported from the live Breezy web app (Breezy-Technologies/breezy,
// app/(dashboard)/assistant/): AssistantPageClient (history panel + main area), ConversationList /
// ConversationListItem (the "Ask Breezy" history: search, rows, rename / delete), ConversationEmpty
// (greeting over EmptyThreadBackground, the prompt bar), Greeting + timeGreeting + messagePool,
// ConversationThread + AssistantThreadHeader (history toggle, title, New chat), AssistantMarkdown /
// AssistantMarkdownTable, AssistantMessageActions, AssistantThinkingIndicator, PromptBar +
// AssistantPromptWithDisclaimer, AssistantUsageLimitNotice, AssistantReplyPreview, the rename / delete
// modals and AssistantFeedbackToast. Token values from app/styles/tokens.light.json, inlined.
// Dummy chats (TODO(backend): the chats service).
// The prototype's gate (CLAUDE.md, "AI Notes and Assistant"): without a trial or plan, past chats stay
// readable but writing is blocked: the prompt bar goes read-only under a strip (the live
// AssistantUsageLimitNotice look) and send becomes "Upgrade" (live PromptUpgradeButton); the field or
// Upgrade opens the Agents Pro paywall. With a plan, a message gets a canned reply after a thinking beat.
import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { paywall, useEntitlements } from "@/lib/billing";

/* ---------- Tokens (light) ---------- */
const C = {
  raise1: "#e3d2cd", raise2: "#f5eae7", raise3: "#f0ebeb", neutral: "#f9f9f9",
  drop1: "rgba(13,12,12,.04)", drop1b: "rgba(13,12,12,.16)", drop2: "rgba(13,12,12,.08)", drop2b: "rgba(13,12,12,.24)",
  baseBg: "rgba(243,242,241,.56)", baseBorder: "rgba(243,242,241,.64)", tan: "rgba(214,189,182,.64)",
  text: "#111010", text2: "#4d4745", text3: "#81756f", placeholder: "#72788c", accent: "#8b5c4e", tagAccent: "rgba(237,205,179,.64)",
  tertiaryBg: "rgba(13,12,12,.08)", primary: "#111010", onPrimary: "#f9f9f9", destructive: "#851b39", destructiveBg: "#ebe1e3",
  affirm: "#316859", tan55: "#af7f71", tan90: "#e3d2cd", vino25: "#851b39",
  warnBg: "#ebe1e3", warnBorder: "#c3818f", warnText: "#851b39", inputBg: "#f3f2f1", inputBorder: "rgba(13,12,12,.24)", inputActive: "#0d0c0c",
};
const FONT = "var(--font-sans)";
const PANEL_W = 400;          // ASSISTANT_HISTORY_PANEL_WIDTH
const COLLAPSE_AT = 1050;     // ASSISTANT_HISTORY_COLLAPSE_MAX_WIDTH
const COL = 700;              // ASSISTANT_MESSAGE_COLUMN_MAX_WIDTH
const TEXT_COL = 660;         // ASSISTANT_CONTENT_TEXT_MAX_WIDTH
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
const DISCLAIMER = "Breezy is AI and can make mistakes. Check important info.";
const LOCK_LINE = "New messages need Agents Pro. Your past chats stay here to read.";

const upgrade = () => paywall.open({ kind: "offer" });

/* ---------- Dummy data ---------- */
type Msg = { id: string; role: "user" | "ai"; content: string; quoted?: string; thinking?: boolean };
type Chat = { id: string; title: string; msgs: Msg[] };
let seq = 0;
const mid = () => `m${++seq}`;
const u = (content: string): Msg => ({ id: mid(), role: "user", content });
const a = (content: string): Msg => ({ id: mid(), role: "ai", content });

const COMPS_TABLE = `| Address | Sold price | $/sqft | Beds | Sold |
|---|---|---|---|---|
| 1608 Rotary Dr | $1,420,000 | $812 | 3 | Nov 2026 |
| 1693 Rendall Pl | $1,940,000 | $861 | 4 | Oct 2026 |
| 3021 Effie St | $1,515,000 | $834 | 3 | Sep 2026 |
| 1755 Lucretia Ave | $1,380,000 | $798 | 3 | Aug 2026 |`;

const CHATS: Chat[] = [
  { id: "c1", title: "Comps for 3016 Effie St", msgs: [
    u("What should 3016 Effie St list for?"),
    a(`Based on **12 sold comps** within a mile of 3016 Effie St (3 bd · 2 ba · 1,873 sqft), a list price between **$1.52M and $1.58M** is well supported.\n\n### Closest sales\n\n${COMPS_TABLE}\n\nThe median is **$827/sqft**. Effie St sits on a larger lot than most of these, so pricing at the top of the range is reasonable if the kitchen has been updated.\n\nWant me to open these comps on the map?`),
    u("Yes, and which of them is the strongest match?"),
    a("**3021 Effie St** is the strongest match: same street, same size within 40 sqft, same bed and bath count, sold three months ago.\n\n- Sold for $1,515,000 after 18 days on market\n- Renovated kitchen and primary bath\n- Lot is 600 sqft smaller than yours\n\nI'd lean on it for the low end of the range."),
  ] },
  { id: "c2", title: "Underbuilt lots near the reservoir", msgs: [
    u("Find underbuilt lots near the Silver Lake reservoir under $1.4M."),
    a("I found **6 lots** under $1.4M within half a mile of the reservoir that are at least 50% underbuilt.\n\n1. **1767 McCollum St**: 72% underbuilt, about 4,640 sqft left to build\n2. **2214 Silver Ridge Ave**: 64% underbuilt, R2 zoning allows a second unit\n3. **1840 Redcliff St**: 58% underbuilt, hillside lot, check the slope rules\n\nThe strongest is McCollum St: a 1,050 sqft house on a 7,400 sqft R1 lot, last sold in 2004."),
  ] },
  { id: "c3", title: "Echo Park market update for my newsletter", msgs: [
    u("Write a short market update for Echo Park for my newsletter."),
    a("## Echo Park, December\n\n**9 homes sold** this month at a median of **$1.18M**, up 2% on November. Days on market fell to 31.\n\n> Inventory is tight going into the new year, which favours sellers who list in January.\n\nIf you're thinking of selling, the next six weeks are a good window. Happy to run the numbers on your home."),
  ] },
  { id: "c4", title: "Follow-up to Dana after the listing consult", msgs: [
    u("Draft a follow-up to Dana after our listing consult on Lucretia Ave."),
    a("Here's a draft:\n\nHi Dana,\n\nThank you for walking me through the house today. As promised, I'll send comps and an ROI view of the light remodel by Friday so you can compare it with selling as is.\n\nBest,\nJames"),
  ] },
  { id: "c5", title: "Expired listings in Echo Park this month", msgs: [
    u("Which listings expired in Echo Park this month?"),
    a("**Five listings** expired in Echo Park this month. Two have owners who bought more than 10 years ago, which makes them strong prospects:\n\n- **1422 Laveta Ter**: listed at $1.29M, 94 days on market, owned since 2009\n- **1916 Morton Ave**: listed at $1.05M, 120 days on market, owned since 2011\n\nWant me to pull the owner contact details?"),
  ] },
];

function cannedReply(text: string): string {
  const t = text.toLowerCase();
  if (/comp|price|worth|list for/.test(t)) return `Here are the closest recent sales I'd use for that, within a mile in Silver Lake:\n\n${COMPS_TABLE}\n\nThe median is **$827/sqft**. Tell me the address and size and I'll put a number on it.`;
  if (/underbuilt|build|adu|lot/.test(t)) return "I found **4 lots** in Silver Lake that are at least 60% underbuilt:\n\n1. **1767 McCollum St**: 72% underbuilt\n2. **2214 Silver Ridge Ave**: 64% underbuilt\n3. **1840 Redcliff St**: 61% underbuilt\n\nWant me to open their Max build reports?";
  if (/email|draft|follow|write|newsletter/.test(t)) return "Here's a draft:\n\nHi there,\n\nThanks again for your time today. I'll send over the comps and next steps by Friday.\n\nBest,\nJames";
  return "Silver Lake is steady going into January: **14 homes sold** in the last 30 days at a median of **$1.46M**, with 28 days on market.\n\n- Price drops are up on homes listed above $2M\n- Underbuilt lots near the reservoir are drawing builder interest\n\nWhat would you like to dig into?";
}

/* ---------- Greeting (timeGreeting.ts + messagePool.ts) ---------- */
type TOD = "morning" | "midday" | "evening" | "latenight";
const timeOfDay = (d: Date): TOD => { const h = d.getHours(); return h >= 5 && h <= 11 ? "morning" : h >= 12 && h <= 16 ? "midday" : h >= 17 && h <= 20 ? "evening" : "latenight"; };
const greetingTitle = (name: string, d: Date) => ({ morning: `Good morning ${name}`, midday: `Hello ${name}`, evening: `Good evening ${name}`, latenight: `Late night ${name}` })[timeOfDay(d)];
const POOL: Record<TOD, string[]> = {
  morning: ["Start with the right comps", "Find your edge early", "Let's line up your deals", "See the market clearly"],
  midday: ["Stay sharp", "Check the numbers", "Need a quick answer?", "Keep it moving"],
  evening: ["Close strong", "Double-check the details", "Prep for tomorrow", "Get ahead"],
  latenight: ["Quiet hours. Clear thinking", "No noise. Just signal", "Find what others missed", "Stay ahead"],
};
const FRIDAY = ["Finish strong", "One more deal", "Wrap it up clean"];
const WEEKEND = ["Plan your next move", "Explore opportunities", "Look deeper", "Something worth a second look"];
function subtitleFor(d: Date) {
  const day = d.getDay();
  const pool = day === 5 ? FRIDAY : day === 0 || day === 6 ? WEEKEND : POOL[timeOfDay(d)];
  return pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
}

/* ---------- Icons (paths copied from the live components / app/images/Assistant) ---------- */
const P = {
  history: "M14 8C14 8.13261 13.9473 8.25979 13.8536 8.35355C13.7598 8.44732 13.6326 8.5 13.5 8.5H2.5C2.36739 8.5 2.24021 8.44732 2.14645 8.35355C2.05268 8.25979 2 8.13261 2 8C2 7.86739 2.05268 7.74022 2.14645 7.64645C2.24021 7.55268 2.36739 7.5 2.5 7.5H13.5C13.6326 7.5 13.7598 7.55268 13.8536 7.64645C13.9473 7.74022 14 7.86739 14 8ZM2.5 4.5H11.5C11.6326 4.5 11.7598 4.44732 11.8536 4.35355C11.9473 4.25979 12 4.13261 12 4C12 3.86739 11.9473 3.74021 11.8536 3.64645C11.7598 3.55268 11.6326 3.5 11.5 3.5H2.5C2.36739 3.5 2.24021 3.55268 2.14645 3.64645C2.05268 3.74021 2 3.86739 2 4C2 4.13261 2.05268 4.25979 2.14645 4.35355C2.24021 4.44732 2.36739 4.5 2.5 4.5ZM8.83333 11.5H2.5C2.36739 11.5 2.24021 11.5527 2.14645 11.6464C2.05268 11.7402 2 11.8674 2 12C2 12.1326 2.05268 12.2598 2.14645 12.3536C2.24021 12.4473 2.36739 12.5 2.5 12.5H8.83333C8.96594 12.5 9.09312 12.4473 9.18689 12.3536C9.28066 12.2598 9.33333 12.1326 9.33333 12C9.33333 11.8674 9.28066 11.7402 9.18689 11.6464C9.09312 11.5527 8.96594 11.5 8.83333 11.5Z",
  search: "M14.3539 13.6464L11.2245 10.5176C12.1315 9.42871 12.5838 8.03201 12.4873 6.6181C12.3908 5.20419 11.7528 3.88193 10.7062 2.92638C9.65963 1.97082 8.28492 1.45555 6.86808 1.48775C5.45125 1.51995 4.10137 2.09714 3.09926 3.09926C2.09714 4.10137 1.51995 5.45125 1.48775 6.86808C1.45555 8.28492 1.97082 9.65963 2.92638 10.7062C3.88193 11.7528 5.20419 12.3908 6.6181 12.4873C8.03201 12.5838 9.42871 12.1315 10.5176 11.2245L13.6464 14.3539C13.6928 14.4003 13.748 14.4372 13.8087 14.4623C13.8694 14.4875 13.9344 14.5004 14.0001 14.5004C14.0658 14.5004 14.1309 14.4875 14.1916 14.4623C14.2523 14.4372 14.3074 14.4003 14.3539 14.3539C14.4003 14.3074 14.4372 14.2523 14.4623 14.1916C14.4875 14.1309 14.5004 14.0658 14.5004 14.0001C14.5004 13.9344 14.4875 13.8694 14.4623 13.8087C14.4372 13.748 14.4003 13.6928 14.3539 13.6464ZM2.50014 7.00014C2.50014 6.11013 2.76406 5.2401 3.25853 4.50008C3.753 3.76006 4.4558 3.18328 5.27807 2.84268C6.10034 2.50209 7.00514 2.41298 7.87805 2.58661C8.75096 2.76024 9.55279 3.18883 10.1821 3.81816C10.8115 4.4475 11.24 5.24932 11.4137 6.12224C11.5873 6.99515 11.4982 7.89995 11.1576 8.72222C10.817 9.54449 10.2402 10.2473 9.50021 10.7418C8.76019 11.2362 7.89016 11.5001 7.00014 11.5001C5.80708 11.4988 4.66325 11.0243 3.81962 10.1807C2.976 9.33704 2.50147 8.19321 2.50014 7.00014Z",
  edit: "M14.2069 4.58561L11.4144 1.79249C11.3215 1.6996 11.2113 1.62592 11.0899 1.57565C10.9686 1.52539 10.8385 1.49951 10.7072 1.49951C10.5759 1.49951 10.4458 1.52539 10.3245 1.57565C10.2031 1.62592 10.0929 1.6996 10 1.79249L2.29313 9.49998C2.19987 9.59251 2.12593 9.70265 2.0756 9.824C2.02528 9.94535 1.99959 10.0755 2.00001 10.2069V13C2.00001 13.2652 2.10536 13.5196 2.2929 13.7071C2.48043 13.8946 2.73479 14 3.00001 14H5.79313C5.9245 14.0004 6.05464 13.9747 6.17599 13.9244C6.29735 13.8741 6.40748 13.8001 6.50001 13.7069L14.2069 5.99999C14.2998 5.90712 14.3734 5.79687 14.4237 5.67553C14.474 5.55419 14.4999 5.42414 14.4999 5.2928C14.4999 5.16146 14.474 5.0314 14.4237 4.91006C14.3734 4.78872 14.2998 4.67847 14.2069 4.58561ZM5.79313 13H3.00001V10.2069L8.50001 4.70686L11.2931 7.49999L5.79313 13ZM12 6.79249L9.20688 3.99999L10.7069 2.49999L13.5 5.29249L12 6.79249Z",
  more: "M5.75 0.75C5.75 0.898336 5.70601 1.04334 5.6236 1.16668C5.54119 1.29001 5.42406 1.38614 5.28701 1.44291C5.14997 1.49968 4.99917 1.51453 4.85368 1.48559C4.7082 1.45665 4.57456 1.38522 4.46967 1.28033C4.36478 1.17544 4.29335 1.0418 4.26441 0.896318C4.23547 0.750832 4.25033 0.600032 4.30709 0.462987C4.36386 0.325943 4.45999 0.208809 4.58332 0.126398C4.70666 0.0439866 4.85166 0 5 0C5.19891 0 5.38968 0.0790175 5.53033 0.21967C5.67098 0.360322 5.75 0.551088 5.75 0.75ZM9.25 0C9.10166 0 8.95666 0.0439866 8.83332 0.126398C8.70999 0.208809 8.61386 0.325943 8.55709 0.462987C8.50033 0.600032 8.48547 0.750832 8.51441 0.896318C8.54335 1.0418 8.61478 1.17544 8.71967 1.28033C8.82456 1.38522 8.9582 1.45665 9.10368 1.48559C9.24917 1.51453 9.39997 1.49968 9.53701 1.44291C9.67406 1.38614 9.79119 1.29001 9.8736 1.16668C9.95601 1.04334 10 0.898336 10 0.75C10 0.551088 9.92098 0.360322 9.78033 0.21967C9.63968 0.0790175 9.44891 0 9.25 0ZM0.75 0C0.601664 0 0.45666 0.0439866 0.333323 0.126398C0.209986 0.208809 0.113856 0.325943 0.0570907 0.462987C0.000324965 0.600032 -0.0145275 0.750832 0.0144114 0.896318C0.0433503 1.0418 0.114781 1.17544 0.21967 1.28033C0.32456 1.38522 0.458197 1.45665 0.603683 1.48559C0.749168 1.51453 0.899968 1.49968 1.03701 1.44291C1.17406 1.38614 1.29119 1.29001 1.3736 1.16668C1.45601 1.04334 1.5 0.898336 1.5 0.75C1.5 0.551088 1.42098 0.360322 1.28033 0.21967C1.13968 0.0790175 0.948913 0 0.75 0Z",
  del: "M13.5 3H11V2.5C11 2.10218 10.842 1.72064 10.5607 1.43934C10.2794 1.15804 9.89782 1 9.5 1H6.5C6.10218 1 5.72064 1.15804 5.43934 1.43934C5.15804 1.72064 5 2.10218 5 2.5V3H2.5C2.36739 3 2.24021 3.05268 2.14645 3.14645C2.05268 3.24021 2 3.36739 2 3.5C2 3.63261 2.05268 3.75979 2.14645 3.85355C2.24021 3.94732 2.36739 4 2.5 4H3V13C3 13.2652 3.10536 13.5196 3.29289 13.7071C3.48043 13.8946 3.73478 14 4 14H12C12.2652 14 12.5196 13.8946 12.7071 13.7071C12.8946 13.5196 13 13.2652 13 13V4H13.5C13.6326 4 13.7598 3.94732 13.8536 3.85355C13.9473 3.75979 14 3.63261 14 3.5C14 3.36739 13.9473 3.24021 13.8536 3.14645C13.7598 3.05268 13.6326 3 13.5 3ZM6 2.5C6 2.36739 6.05268 2.24021 6.14645 2.14645C6.24021 2.05268 6.36739 2 6.5 2H9.5C9.63261 2 9.75979 2.05268 9.85355 2.14645C9.94732 2.24021 10 2.36739 10 2.5V3H6V2.5ZM12 13H4V4H12V13ZM7 6.5V10.5C7 10.6326 6.94732 10.7598 6.85355 10.8536C6.75979 10.9473 6.63261 11 6.5 11C6.36739 11 6.24021 10.9473 6.14645 10.8536C6.05268 10.7598 6 10.6326 6 10.5V6.5C6 6.36739 6.05268 6.24021 6.14645 6.14645C6.24021 6.05268 6.36739 6 6.5 6C6.63261 6 6.75979 6.05268 6.85355 6.14645C6.94732 6.24021 7 6.36739 7 6.5ZM10 6.5V10.5C10 10.6326 9.94732 10.7598 9.85355 10.8536C9.75979 10.9473 9.63261 11 9.5 11C9.36739 11 9.24021 10.9473 9.14645 10.8536C9.05268 10.7598 9 10.6326 9 10.5V6.5C9 6.36739 9.05268 6.24021 9.14645 6.14645C9.24021 6.05268 9.36739 6 9.5 6C9.63261 6 9.75979 6.05268 9.85355 6.14645C9.94732 6.24021 10 6.36739 10 6.5Z",
  newChat: "M14.3538 3.64615L12.3538 1.64615C12.3073 1.59967 12.2522 1.56279 12.1915 1.53763C12.1308 1.51246 12.0657 1.49951 12 1.49951C11.9343 1.49951 11.8692 1.51246 11.8085 1.53763C11.7478 1.56279 11.6927 1.59967 11.6462 1.64615L5.64625 7.64615C5.59983 7.69262 5.56303 7.74778 5.53793 7.80848C5.51284 7.86918 5.49995 7.93422 5.5 7.99991V9.9999C5.5 10.1325 5.55268 10.2597 5.64645 10.3535C5.74021 10.4472 5.86739 10.4999 6 10.4999H8C8.06568 10.5 8.13073 10.4871 8.19143 10.462C8.25212 10.4369 8.30728 10.4001 8.35375 10.3537L14.3538 4.35366C14.4002 4.30722 14.4371 4.25207 14.4623 4.19138C14.4874 4.13068 14.5004 4.06561 14.5004 3.99991C14.5004 3.9342 14.4874 3.86913 14.4623 3.80843C14.4371 3.74774 14.4002 3.69259 14.3538 3.64615ZM7.79313 9.4999H6.5V8.20678L10.5 4.20678L11.7931 5.49991L7.79313 9.4999ZM12.5 4.79303L11.2069 3.49991L12 2.70678L13.2931 3.99991L12.5 4.79303ZM14 7.99991V12.9999C14 13.2651 13.8946 13.5195 13.7071 13.707C13.5196 13.8945 13.2652 13.9999 13 13.9999H3C2.73478 13.9999 2.48043 13.8945 2.29289 13.707C2.10536 13.5195 2 13.2651 2 12.9999V2.9999C2 2.73469 2.10536 2.48033 2.29289 2.2928C2.48043 2.10526 2.73478 1.9999 3 1.9999H8C8.13261 1.9999 8.25979 2.05258 8.35355 2.14635C8.44732 2.24012 8.5 2.3673 8.5 2.4999C8.5 2.63251 8.44732 2.75969 8.35355 2.85346C8.25979 2.94723 8.13261 2.9999 8 2.9999H3V12.9999H13V7.99991C13 7.8673 13.0527 7.74012 13.1464 7.64635C13.2402 7.55258 13.3674 7.49991 13.5 7.49991C13.6326 7.49991 13.7598 7.55258 13.8536 7.64635C13.9473 7.74012 14 7.8673 14 7.99991Z",
  send: "M10.2826 5.78309C10.2129 5.85301 10.1301 5.90849 10.0389 5.94634C9.94775 5.9842 9.85001 6.00368 9.7513 6.00368C9.65259 6.00368 9.55485 5.9842 9.46369 5.94634C9.37252 5.90849 9.28973 5.85301 9.22005 5.78309L6.00193 2.56497V11.7525C6.00193 11.9514 5.92291 12.1421 5.78226 12.2828C5.6416 12.4234 5.45084 12.5025 5.25193 12.5025C5.05301 12.5025 4.86225 12.4234 4.7216 12.2828C4.58094 12.1421 4.50193 11.9514 4.50193 11.7525V2.56497L1.28255 5.78309C1.14165 5.92399 0.950558 6.00314 0.751301 6.00314C0.552044 6.00314 0.360947 5.92399 0.220051 5.78309C0.0791548 5.6422 0 5.4511 0 5.25184C0 5.05258 0.0791548 4.86149 0.220051 4.72059L4.72005 0.220591C4.78973 0.150671 4.87252 0.0951938 4.96369 0.0573398C5.05485 0.0194858 5.15259 0 5.2513 0C5.35001 0 5.44775 0.0194858 5.53892 0.0573398C5.63008 0.0951938 5.71287 0.150671 5.78255 0.220591L10.2826 4.72059C10.3525 4.79027 10.4079 4.87306 10.4458 4.96423C10.4837 5.05539 10.5031 5.15313 10.5031 5.25184C10.5031 5.35055 10.4837 5.44829 10.4458 5.53946C10.4079 5.63062 10.3525 5.71341 10.2826 5.78309Z",
  mic: "M5 10C5.7954 9.99917 6.55798 9.68284 7.12041 9.12041C7.68284 8.55798 7.99917 7.7954 8 7V3C8 2.20435 7.68393 1.44129 7.12132 0.87868C6.55871 0.31607 5.79565 0 5 0C4.20435 0 3.44129 0.31607 2.87868 0.87868C2.31607 1.44129 2 2.20435 2 3V7C2.00083 7.7954 2.31716 8.55798 2.87959 9.12041C3.44202 9.68284 4.2046 9.99917 5 10ZM3 3C3 2.46957 3.21071 1.96086 3.58579 1.58579C3.96086 1.21071 4.46957 1 5 1C5.53043 1 6.03914 1.21071 6.41421 1.58579C6.78929 1.96086 7 2.46957 7 3V7C7 7.53043 6.78929 8.03914 6.41421 8.41421C6.03914 8.78929 5.53043 9 5 9C4.46957 9 3.96086 8.78929 3.58579 8.41421C3.21071 8.03914 3 7.53043 3 7V3ZM5.5 11.975V14C5.5 14.1326 5.44732 14.2598 5.35355 14.3536C5.25979 14.4473 5.13261 14.5 5 14.5C4.86739 14.5 4.74021 14.4473 4.64645 14.3536C4.55268 14.2598 4.5 14.1326 4.5 14V11.975C3.26728 11.8496 2.12485 11.2715 1.29365 10.3525C0.462451 9.4336 0.00152257 8.23909 0 7C0 6.86739 0.0526785 6.74021 0.146447 6.64645C0.240215 6.55268 0.367392 6.5 0.5 6.5C0.632608 6.5 0.759785 6.55268 0.853553 6.64645C0.947321 6.74021 1 6.86739 1 7C1 8.06087 1.42143 9.07828 2.17157 9.82843C2.92172 10.5786 3.93913 11 5 11C6.06087 11 7.07828 10.5786 7.82843 9.82843C8.57857 9.07828 9 8.06087 9 7C9 6.86739 9.05268 6.74021 9.14645 6.64645C9.24021 6.55268 9.36739 6.5 9.5 6.5C9.63261 6.5 9.75979 6.55268 9.85355 6.64645C9.94732 6.74021 10 6.86739 10 7C9.99848 8.23909 9.53755 9.4336 8.70635 10.3525C7.87515 11.2715 6.73272 11.8496 5.5 11.975Z",
  thumbUp: "M13.625 4.0075C13.4842 3.84795 13.3111 3.72019 13.1171 3.63269C12.9231 3.54519 12.7128 3.49996 12.5 3.5H9V2.5C9 1.83696 8.73661 1.20107 8.26777 0.732233C7.79893 0.263392 7.16304 1.28189e-07 6.5 1.28189e-07C6.40711 -6.63752e-05 6.31604 0.0257445 6.237 0.0745385C6.15795 0.123333 6.09407 0.19318 6.0525 0.27625L3.69125 5H1C0.734784 5 0.48043 5.10536 0.292893 5.29289C0.105357 5.48043 0 5.73478 0 6V11.5C0 11.7652 0.105357 12.0196 0.292893 12.2071C0.48043 12.3946 0.734784 12.5 1 12.5H11.75C12.1154 12.5001 12.4684 12.3668 12.7425 12.1252C13.0166 11.8835 13.1931 11.5501 13.2388 11.1875L13.9888 5.1875C14.0153 4.97626 13.9966 4.76179 13.9339 4.55833C13.8712 4.35488 13.7659 4.16711 13.625 4.0075ZM1 6H3.5V11.5H1V6ZM12.9963 5.0625L12.2463 11.0625C12.231 11.1834 12.1722 11.2945 12.0808 11.3751C11.9895 11.4556 11.8718 11.5 11.75 11.5H4.5V5.61812L6.79437 1.02875C7.13443 1.09681 7.4404 1.2806 7.66021 1.54884C7.88002 1.81708 8.0001 2.1532 8 2.5V4C8 4.13261 8.05268 4.25979 8.14645 4.35355C8.24021 4.44732 8.36739 4.5 8.5 4.5H12.5C12.571 4.49998 12.6411 4.51505 12.7058 4.54423C12.7704 4.5734 12.8282 4.61601 12.8751 4.66922C12.9221 4.72242 12.9571 4.78501 12.978 4.85282C12.9989 4.92063 13.0051 4.9921 12.9963 5.0625Z",
  thumbDown: "M14.9888 9.8125L14.2388 3.8125C14.1931 3.44993 14.0166 3.1165 13.7425 2.87483C13.4684 2.63316 13.1154 2.49987 12.75 2.5H2C1.73478 2.5 1.48043 2.60536 1.29289 2.79289C1.10536 2.98043 1 3.23478 1 3.5V9C1 9.26522 1.10536 9.51957 1.29289 9.70711C1.48043 9.89464 1.73478 10 2 10H4.69125L7.0525 14.7238C7.09407 14.8068 7.15795 14.8767 7.237 14.9255C7.31604 14.9743 7.40711 15.0001 7.5 15C8.16304 15 8.79893 14.7366 9.26777 14.2678C9.73661 13.7989 10 13.163 10 12.5V11.5H13.5C13.7129 11.5001 13.9233 11.4548 14.1173 11.3673C14.3113 11.2798 14.4845 11.152 14.6253 10.9923C14.7662 10.8327 14.8714 10.645 14.9341 10.4415C14.9967 10.2381 15.0154 10.0237 14.9888 9.8125ZM4.5 9H2V3.5H4.5V9ZM13.875 10.3306C13.8284 10.3842 13.7708 10.4271 13.706 10.4564C13.6413 10.4856 13.571 10.5005 13.5 10.5H9.5C9.36739 10.5 9.24021 10.5527 9.14645 10.6464C9.05268 10.7402 9 10.8674 9 11V12.5C9.0001 12.8468 8.88002 13.1829 8.66021 13.4512C8.4404 13.7194 8.13443 13.9032 7.79437 13.9712L5.5 9.38188V3.5H12.75C12.8718 3.49996 12.9895 3.54439 13.0808 3.62494C13.1722 3.7055 13.231 3.81664 13.2463 3.9375L13.9963 9.9375C14.0056 10.0079 13.9996 10.0795 13.9787 10.1473C13.9578 10.2152 13.9224 10.2777 13.875 10.3306Z",
  copy: "M11.5 0H3.5C3.36739 0 3.24021 0.0526785 3.14645 0.146447C3.05268 0.240215 3 0.367392 3 0.5V3H0.5C0.367392 3 0.240215 3.05268 0.146447 3.14645C0.0526785 3.24021 0 3.36739 0 3.5V11.5C0 11.6326 0.0526785 11.7598 0.146447 11.8536C0.240215 11.9473 0.367392 12 0.5 12H8.5C8.63261 12 8.75979 11.9473 8.85355 11.8536C8.94732 11.7598 9 11.6326 9 11.5V9H11.5C11.6326 9 11.7598 8.94732 11.8536 8.85355C11.9473 8.75979 12 8.63261 12 8.5V0.5C12 0.367392 11.9473 0.240215 11.8536 0.146447C11.7598 0.0526785 11.6326 0 11.5 0ZM8 11H1V4H8V11ZM11 8H9V3.5C9 3.36739 8.94732 3.24021 8.85355 3.14645C8.75979 3.05268 8.63261 3 8.5 3H4V1H11V8Z",
  reply: "M14.5004 12.5C14.5004 12.6326 14.4477 12.7598 14.3539 12.8536C14.2602 12.9474 14.133 13 14.0004 13C13.8678 13 13.7406 12.9474 13.6468 12.8536C13.5531 12.7598 13.5004 12.6326 13.5004 12.5C13.4987 11.0419 12.9187 9.64387 11.8877 8.61277C10.8566 7.58168 9.45858 7.00169 8.00039 7.00003H3.20727L5.35414 9.14628C5.44796 9.2401 5.50067 9.36735 5.50067 9.50003C5.50067 9.63272 5.44796 9.75996 5.35414 9.85378C5.26032 9.9476 5.13308 10.0003 5.00039 10.0003C4.86771 10.0003 4.74046 9.9476 4.64664 9.85378L1.64664 6.85378C1.60016 6.80735 1.56328 6.7522 1.53811 6.6915C1.51295 6.63081 1.5 6.56574 1.5 6.50003C1.5 6.43433 1.51295 6.36926 1.53811 6.30856C1.56328 6.24786 1.60016 6.19272 1.64664 6.14628L4.64664 3.14628C4.74046 3.05246 4.86771 2.99976 5.00039 2.99976C5.13308 2.99976 5.26032 3.05246 5.35414 3.14628C5.44796 3.2401 5.50067 3.36735 5.50067 3.50003C5.50067 3.63272 5.44796 3.75996 5.35414 3.85378L3.20727 6.00003H8.00039C9.72374 6.00185 11.376 6.68726 12.5946 7.90585C13.8132 9.12444 14.4986 10.7767 14.5004 12.5Z",
  replyPreview: "M10.523 8.64797L8.27297 10.898C8.1673 11.0036 8.02397 11.063 7.87453 11.063C7.72509 11.063 7.58177 11.0036 7.47609 10.898C7.37042 10.7923 7.31106 10.649 7.31106 10.4995C7.31106 10.3501 7.37042 10.2068 7.47609 10.1011L8.76562 8.8125H3.375C3.22582 8.8125 3.08274 8.75324 2.97725 8.64775C2.87176 8.54226 2.8125 8.39918 2.8125 8.25V1.5C2.8125 1.35082 2.87176 1.20774 2.97725 1.10225C3.08274 0.996763 3.22582 0.9375 3.375 0.9375C3.52418 0.9375 3.66726 0.996763 3.77275 1.10225C3.87824 1.20774 3.9375 1.35082 3.9375 1.5V7.6875H8.76562L7.47563 6.39797C7.4233 6.34565 7.3818 6.28353 7.35348 6.21516C7.32516 6.1468 7.31059 6.07353 7.31059 5.99953C7.31059 5.92553 7.32516 5.85226 7.35348 5.7839C7.3818 5.71553 7.4233 5.65342 7.47563 5.60109C7.52795 5.54877 7.59007 5.50727 7.65843 5.47895C7.72679 5.45063 7.80007 5.43606 7.87406 5.43606C7.94806 5.43606 8.02133 5.45063 8.0897 5.47895C8.15806 5.50727 8.22018 5.54877 8.2725 5.60109L10.5225 7.85109C10.575 7.90332 10.6166 7.96539 10.645 8.03375C10.6735 8.10211 10.6881 8.1754 10.6882 8.24943C10.6882 8.32347 10.6737 8.39678 10.6453 8.46517C10.6169 8.53356 10.5754 8.59568 10.523 8.64797Z",
  close: "M12.854 12.1463C12.9005 12.1927 12.9373 12.2479 12.9625 12.3086C12.9876 12.3693 13.0006 12.4343 13.0006 12.5C13.0006 12.5657 12.9876 12.6308 12.9625 12.6915C12.9373 12.7522 12.9005 12.8073 12.854 12.8538C12.8076 12.9002 12.7524 12.9371 12.6917 12.9622C12.631 12.9874 12.566 13.0003 12.5003 13.0003C12.4346 13.0003 12.3695 12.9874 12.3088 12.9622C12.2481 12.9371 12.193 12.9002 12.1465 12.8538L8.00028 8.70691L3.85403 12.8538C3.76021 12.9476 3.63296 13.0003 3.50028 13.0003C3.3676 13.0003 3.24035 12.9476 3.14653 12.8538C3.05271 12.76 3 12.6327 3 12.5C3 12.3674 3.05271 12.2401 3.14653 12.1463L7.2934 8.00003L3.14653 3.85378C3.05271 3.75996 3 3.63272 3 3.50003C3 3.36735 3.05271 3.2401 3.14653 3.14628C3.24035 3.05246 3.3676 2.99976 3.50028 2.99976C3.63296 2.99976 3.76021 3.05246 3.85403 3.14628L8.00028 7.29316L12.1465 3.14628C12.2403 3.05246 12.3676 2.99976 12.5003 2.99976C12.633 2.99976 12.7602 3.05246 12.854 3.14628C12.9478 3.2401 13.0006 3.36735 13.0006 3.50003C13.0006 3.63272 12.9478 3.75996 12.854 3.85378L8.70715 8.00003L12.854 12.1463Z",
  success: "M8 1.5C6.71442 1.5 5.45772 1.88122 4.3888 2.59545C3.31988 3.30968 2.48676 4.32484 1.99479 5.51256C1.50282 6.70028 1.37409 8.00721 1.6249 9.26809C1.8757 10.529 2.49477 11.6872 3.40381 12.5962C4.31285 13.5052 5.47104 14.1243 6.73192 14.3751C7.99279 14.6259 9.29973 14.4972 10.4874 14.0052C11.6752 13.5132 12.6903 12.6801 13.4046 11.6112C14.1188 10.5423 14.5 9.28558 14.5 8C14.4982 6.27665 13.8128 4.62441 12.5942 3.40582C11.3756 2.18722 9.72335 1.50182 8 1.5ZM10.8538 6.85375L7.35375 10.3538C7.30732 10.4002 7.25217 10.4371 7.19147 10.4623C7.13077 10.4874 7.06571 10.5004 7 10.5004C6.9343 10.5004 6.86923 10.4874 6.80853 10.4623C6.74783 10.4371 6.69269 10.4002 6.64625 10.3538L5.14625 8.85375C5.05243 8.75993 4.99972 8.63268 4.99972 8.5C4.99972 8.36732 5.05243 8.24007 5.14625 8.14625C5.24007 8.05243 5.36732 7.99972 5.5 7.99972C5.63268 7.99972 5.75993 8.05243 5.85375 8.14625L7 9.29313L10.1463 6.14625C10.1927 6.09979 10.2479 6.06294 10.3086 6.0378C10.3693 6.01266 10.4343 5.99972 10.5 5.99972C10.5657 5.99972 10.6308 6.01266 10.6915 6.0378C10.7521 6.06294 10.8073 6.09979 10.8538 6.14625C10.9002 6.1927 10.9371 6.24786 10.9622 6.30855C10.9873 6.36925 11.0003 6.4343 11.0003 6.5C11.0003 6.5657 10.9873 6.63075 10.9622 6.69145C10.9371 6.75214 10.9002 6.8073 10.8538 6.85375Z",
};
function Ico({ d, w = 16, h = 16, vb, fill = "currentColor", style }: { d: string; w?: number; h?: number; vb?: string; fill?: string; style?: React.CSSProperties }) {
  return <svg aria-hidden="true" width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} fill="none" style={{ display: "block", flexShrink: 0, ...style }}><path d={d} fill={fill} /></svg>;
}

/** BreezyBrandMark (the greeting logo) and the thinking icon share the arches over blurred circles. */
function BrandMark({ size = 38, thinking }: { size?: number; thinking?: boolean }) {
  const id = useId().replace(/:/g, "");
  if (thinking) {
    return (
      <svg aria-hidden="true" viewBox="0 0 23 23" fill="none" style={{ width: 22.639, height: 22.639, flexShrink: 0 }}>
        <mask id={`${id}m`} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="3" y="5" width="16" height="12">
          <path d="M10.6004 16.5263H3.53711V8.74017C3.53711 6.79108 5.11849 5.2085 7.06756 5.2085C9.01663 5.2085 10.6004 6.79109 10.6004 8.74017V16.5263ZM18.9243 16.5263H11.861V8.74017C11.861 6.79108 13.4436 5.2085 15.3927 5.2085C17.3417 5.2085 18.9243 6.79109 18.9243 8.74017L18.9243 16.5263Z" fill={C.raise2} />
        </mask>
        <g mask={`url(#${id}m)`}>
          <g filter={`url(#${id}a)`}><circle cx="6.27929" cy="13.5301" r="10.5234" fill={C.tan55} /></g>
          <g filter={`url(#${id}b)`}><circle cx="15.2096" cy="6.89767" r="7.4283" fill={C.tan90} /></g>
          <g filter={`url(#${id}c)`}><circle cx="14.3252" cy="16.0946" r="6.54398" fill={C.vino25} /></g>
        </g>
        <defs>
          <filter id={`${id}a`} x="-15.9172" y="-8.66634" width="44.393" height="44.393" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="5.83653" /></filter>
          <filter id={`${id}b`} x="1.41413" y="-6.89776" width="27.5917" height="27.5908" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="3.18356" /></filter>
          <filter id={`${id}c`} x="-6.54477" y="-4.77536" width="41.7399" height="41.74" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="7.16301" /></filter>
        </defs>
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 38 38" fill="none">
      <mask id={`${id}m`} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="5" y="9" width="27" height="20">
        <path d="M17.6676 28.2104H5.89551V15.2335C5.89551 11.9851 8.53115 9.34741 11.7796 9.34741C15.028 9.34741 17.6676 11.9851 17.6676 15.2335V28.2104ZM31.5408 28.2104H19.7687V15.2335C19.7687 11.9851 22.4064 9.34741 25.6548 9.34741C28.9032 9.34741 31.5408 11.9851 31.5408 15.2335L31.5408 28.2104Z" fill={C.raise2} />
      </mask>
      <g mask={`url(#${id}m)`}>
        <g filter={`url(#${id}a)`}><circle cx="10.4648" cy="22.5502" r="17.5391" fill={C.tan55} /></g>
        <g filter={`url(#${id}b)`}><circle cx="25.3512" cy="11.4961" r="12.3805" fill={C.tan90} /></g>
        <g filter={`url(#${id}c)`}><circle cx="23.8773" cy="26.8244" r="10.9066" fill={C.vino25} /></g>
      </g>
      <defs>
        <filter id={`${id}a`} x="-26.5293" y="-14.444" width="73.9883" height="73.9883" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="9.72754" /></filter>
        <filter id={`${id}b`} x="2.35884" y="-11.4963" width="45.9845" height="45.9847" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="5.30593" /></filter>
        <filter id={`${id}c`} x="-10.906" y="-7.95897" width="69.5669" height="69.5666" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="11.9383" /></filter>
      </defs>
    </svg>
  );
}

/* ---------- Stylesheet (hover / focus states and animations the inline styles can't express) ---------- */
const CSS = `
@keyframes bzaIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes bzaSweep{0%{mask-position:150% 0;-webkit-mask-position:150% 0}100%{mask-position:-50% 0;-webkit-mask-position:-50% 0}}
body:has([data-ai-page]) [data-create-intro],body:has([data-ai-page]) [data-journeys]{display:none!important}
.bza, .bza *{box-sizing:border-box;font-family:${FONT}}
.bza button{font-family:${FONT}}
.bza-noscroll{scrollbar-width:none}.bza-noscroll::-webkit-scrollbar{display:none}
.bza-item{transition:background 120ms ease}.bza-item:hover{background:${C.drop1}}
.bza-item[data-active="true"],.bza-item[data-active="true"]:hover{background:${C.raise1}!important}
.bza-item[data-menu="true"]{background:${C.drop1}!important}
.bza-act:hover{background:${C.tertiaryBg}}
.bza-mi{color:${C.text}}.bza-mi:hover{color:${C.destructive}}
.bza-msgact:hover{background:${C.drop1}}
.bza-btn{transition:transform .15s}.bza-btn:hover:not(:disabled){transform:scale(1.02)}.bza-btn:active:not(:disabled){transform:scale(.98)}
.bza-input::placeholder{color:${C.placeholder};opacity:1}
.bza-search::placeholder{color:${C.text};opacity:1}
.bza-dismiss:hover{background:${C.drop1}}
.bza-bright{position:absolute;left:0;top:0;color:${C.text};pointer-events:none;user-select:none;
  mask-image:linear-gradient(90deg,transparent 0%,transparent 32%,rgb(0 0 0 / 35%) 48%,rgb(0 0 0) 62%,rgb(0 0 0) 100%);
  -webkit-mask-image:linear-gradient(90deg,transparent 0%,transparent 32%,rgb(0 0 0 / 35%) 48%,rgb(0 0 0) 62%,rgb(0 0 0) 100%);
  mask-size:200% 100%;-webkit-mask-size:200% 100%;mask-repeat:no-repeat;-webkit-mask-repeat:no-repeat;animation:bzaSweep 1.75s linear infinite}
@media (prefers-reduced-motion: reduce){.bza-bright{display:none}}
.bza-md{width:100%;display:flex;flex-direction:column;gap:20px;font:400 15px/22.5px ${FONT};letter-spacing:-.3px;color:${C.text};text-align:left;overflow-wrap:break-word}
.bza-md p{margin:0}
.bza-md h1{margin:0;font:400 22px/32px ${FONT};letter-spacing:0}
.bza-md h2{margin:0;font:700 18px/24px ${FONT};letter-spacing:0}
.bza-md h3,.bza-md h4{margin:0;font:700 15px/20px ${FONT};letter-spacing:0}
.bza-md strong{font-weight:700}
.bza-md ul,.bza-md ol{margin:0 0 0 12px;padding:0;list-style:none}
.bza-md li{display:flex;align-items:flex-start;gap:12px;margin:0;padding:2px 0}
.bza-md ol{counter-reset:bzaol}.bza-md ol>li{counter-increment:bzaol}.bza-md ol>li::before{content:counter(bzaol) ".";flex-shrink:0}
.bza-md hr{margin:0;border:0;border-top:1px solid ${C.drop1b}}
.bza-md blockquote{display:flex;align-items:center;gap:16px;margin:0;padding:8px 0}
.bza-md blockquote::before{content:"";flex-shrink:0;width:4px;align-self:stretch;border-radius:16px;background:${C.tagAccent}}
.bza-md code{border-radius:6px;background:${C.tertiaryBg};padding:0 4px;font-family:"Geist Mono",ui-monospace,monospace;font-size:15px}
.bza-md a{color:${C.accent};text-decoration:none}
.bza-table{display:block;align-self:stretch;width:100%;max-width:700px;overflow:auto hidden;margin:0;border-top:1px solid ${C.drop1b};border-bottom:1px solid ${C.drop1b}}
.bza-table table{border-collapse:collapse;border-spacing:0;table-layout:fixed;width:100%;font:400 15px/22.5px ${FONT};letter-spacing:-.3px;color:${C.text}}
.bza-table th,.bza-table td{min-height:36px;padding:8px 12px;border-bottom:1px solid ${C.drop1b};text-align:left;vertical-align:middle;overflow-wrap:anywhere}
.bza-table th{background:${C.drop1};font-weight:700}
.bza-table tbody tr:last-child td{border-bottom:none}
`;

/* ---------- Minimal markdown (what AssistantMarkdown renders: paragraphs, headings, lists, quotes, tables) ---------- */
function inline(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) out.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) out.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    else out.push(<em key={k++}>{tok.slice(1, -1)}</em>);
    last = m.index + tok.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
function Markdown({ content }: { content: string }) {
  const blocks = content.trim().split(/\n{2,}/);
  return (
    <div className="bza-md">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.every(l => l.trim().startsWith("|"))) {
          const head = cells(lines[0]); const body = lines.slice(2).map(cells);
          return (
            <div key={i} className="bza-table"><table>
              <thead><tr>{head.map((h, j) => <th key={j}>{inline(h)}</th>)}</tr></thead>
              <tbody>{body.map((r, j) => <tr key={j}>{r.map((c, n) => <td key={n}>{inline(c)}</td>)}</tr>)}</tbody>
            </table></div>
          );
        }
        const h = /^(#{1,4})\s+(.*)$/.exec(b);
        if (h && lines.length === 1) { const Tag = (["h1", "h2", "h3", "h4"] as const)[h[1].length - 1]; return <Tag key={i}>{inline(h[2])}</Tag>; }
        if (lines.every(l => /^\s*[-*]\s+/.test(l))) return (
          <ul key={i}>{lines.map((l, j) => <li key={j}><svg aria-hidden="true" viewBox="0 0 4 4" style={{ width: 4, height: 4, flexShrink: 0, marginTop: 8, color: C.text3 }}><circle cx="2" cy="2" r="2" fill="currentColor" /></svg><div style={{ flex: 1, minWidth: 0 }}>{inline(l.replace(/^\s*[-*]\s+/, ""))}</div></li>)}</ul>
        );
        if (lines.every(l => /^\s*\d+\.\s+/.test(l))) return (
          <ol key={i}>{lines.map((l, j) => <li key={j}><div style={{ flex: 1, minWidth: 0 }}>{inline(l.replace(/^\s*\d+\.\s+/, ""))}</div></li>)}</ol>
        );
        if (lines.every(l => l.startsWith(">"))) return <blockquote key={i}><p>{inline(lines.map(l => l.replace(/^>\s?/, "")).join(" "))}</p></blockquote>;
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
      })}
    </div>
  );
}
const plain = (md: string) => md.replace(/^#{1,6}\s+/gm, "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/^\s*[-*+]\s+/gm, "").replace(/\s+/g, " ").trim();

/* ---------- web2.0 Button (tertiary / primary / destructive; regular 40 px, small 28 px) ---------- */
function Btn({ variant, size = "regular", children, onClick, disabled, style }: { variant: "primary" | "tertiary" | "destructive"; size?: "regular" | "small"; children: ReactNode; onClick?: (e: React.MouseEvent) => void; disabled?: boolean; style?: React.CSSProperties }) {
  const v = variant === "primary" ? { background: disabled ? "#d5d7dc" : C.primary, color: disabled ? "#383c46" : C.onPrimary }
    : variant === "destructive" ? { background: C.destructiveBg, color: C.destructive, opacity: disabled ? .5 : 1 }
    : { background: C.tertiaryBg, color: C.text, opacity: disabled ? .5 : 1 };
  const s = size === "small" ? { height: 28, padding: "0 12px", font: `700 12px/16px ${FONT}` } : { height: 40, padding: "0 16px", font: `700 15px/16px ${FONT}` };
  return (
    <button type="button" className="bza-btn" disabled={disabled} onClick={onClick}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, border: "none", borderRadius: 999, cursor: disabled ? "not-allowed" : "pointer", whiteSpace: "nowrap", flexShrink: 0, ...v, ...s, ...style }}>
      {children}
    </button>
  );
}

/* ---------- Toast (AssistantFeedbackToast) ---------- */
function Toast({ message, placement }: { message: string; placement: "above" | "inline" }) {
  return (
    <div role="status" style={{ zIndex: 1100, display: "inline-flex", alignItems: "center", gap: 8, width: 250, height: 48, padding: "8px 8px 8px 16px", borderRadius: 16, border: `.5px solid ${C.drop1b}`, background: "#1f1f1f", boxShadow: "0 3px 10px 0 rgb(0 0 0 / 7%)", backdropFilter: "blur(11.5px)", pointerEvents: "none",
      ...(placement === "above" ? { position: "absolute", left: "50%", bottom: "calc(100% + 16px)", transform: "translateX(-50%)" } : { position: "relative" }) }}>
      <Ico d={P.success} fill="#F9F9F9" />
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#f9f9f9", font: `400 12px/16px ${FONT}` }}>{message}</span>
    </div>
  );
}

/* ---------- Thinking indicator (AssistantThinkingIndicator) ---------- */
function Thinking() {
  const label = "Thinking...";
  return (
    <div role="status" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <BrandMark thinking />
      <span style={{ position: "relative", display: "inline-block", font: `400 15px/21px ${FONT}`, letterSpacing: "-.3px", whiteSpace: "pre-wrap" }}>
        <span style={{ color: C.text3, opacity: .72 }}>{label}</span>
        <span className="bza-bright" aria-hidden="true">{label}</span>
      </span>
    </div>
  );
}

/* ---------- Message actions (AssistantMessageActions) ---------- */
function MessageActions({ content, onReply, onCopied }: { content: string; onReply: () => void; onCopied: () => void }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [copied, setCopied] = useState(false);
  const btn = (active: boolean): React.CSSProperties => ({ all: "unset", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 28, minHeight: 28, cursor: "pointer", borderRadius: 8, color: C.text, background: active ? C.tertiaryBg : undefined });
  return (
    <div aria-label="Assistant message actions" style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <button type="button" aria-label="Helpful response" className={vote === "up" ? "" : "bza-msgact"} style={btn(vote === "up")} onClick={() => setVote("up")}><Ico d={P.thumbUp} w={14} h={13} style={{ width: 14, height: 12.5 }} /></button>
      <button type="button" aria-label="Unhelpful response" className={vote === "down" ? "" : "bza-msgact"} style={btn(vote === "down")} onClick={() => setVote("down")}><Ico d={P.thumbDown} /></button>
      <button type="button" aria-label="Copy response" className="bza-msgact" style={btn(false)} onClick={() => {
        void navigator.clipboard?.writeText(content).catch(() => {});
        setCopied(true); onCopied(); window.setTimeout(() => setCopied(false), 3000);
      }}>
        {copied ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 7.2L5.4 10.1L11.5 3.9" stroke={C.affirm} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg> : <Ico d={P.copy} w={12} h={12} />}
      </button>
      <button type="button" aria-label="Reply with this response" className="bza-msgact" style={btn(false)} onClick={onReply}><Ico d={P.reply} /></button>
    </div>
  );
}

/* ---------- Prompt bar (PromptBar + AssistantPromptWithDisclaimer + AssistantUsageLimitNotice) ---------- */
function PromptBar({ value, onChange, onSend, locked, disabled, replyPreview, onDismissReply, autoFocus }: {
  value: string; onChange: (v: string) => void; onSend: () => void; locked: boolean; disabled: boolean;
  replyPreview: string | null; onDismissReply: () => void; autoFocus?: boolean;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ta.current; if (!el) return;
    el.style.height = "auto"; el.style.height = `${Math.min(Math.max(el.scrollHeight, 21), 200)}px`;
  }, [value]);
  useEffect(() => { if (replyPreview) ta.current?.focus(); }, [replyPreview]);
  const hasInput = value.trim().length > 0;
  const off = disabled || locked;
  return (
    <div style={{ display: "flex", width: "100%", flexDirection: "column", alignItems: "stretch" }}>
      <div
        onMouseDown={e => {
          const t = e.target as HTMLElement;
          if (t.closest("button, a, textarea")) return;
          e.preventDefault();
          if (locked) { upgrade(); return; }
          if (!off) ta.current?.focus();
        }}
        style={{ width: "100%", maxWidth: TEXT_COL, display: "flex", padding: 16, flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 12, alignSelf: "center",
          borderRadius: 28, border: `1px solid ${C.drop1b}`, background: `linear-gradient(0deg, ${C.baseBg}, ${C.baseBg}), ${C.neutral}`, backdropFilter: "blur(8px)", overflow: "hidden", cursor: locked ? "pointer" : off ? "default" : "text" }}>
        {replyPreview && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", borderRadius: 5, background: C.raise3 }}>
            <Ico d={P.replyPreview} w={12} h={12} fill={C.text3} />
            <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
              <span title={replyPreview} style={{ display: "block", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", color: C.text2, font: `400 14px/20px ${FONT}` }}>{replyPreview}</span>
            </div>
            <button type="button" aria-label="Cancel reply" className="bza-dismiss" onClick={onDismissReply} style={{ all: "unset", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: "50%", cursor: "pointer", color: C.text }}><Ico d={P.close} /></button>
          </div>
        )}
        <div style={{ display: "flex", padding: "12px 16px", alignItems: "center", gap: 12, alignSelf: "stretch", width: "100%", minHeight: 21, flex: 1, flexShrink: 0, minWidth: 0 }}>
          <textarea ref={ta} className="bza-input" aria-label="Message prompt" rows={1} placeholder="How can I help you today?" value={value} readOnly={locked} autoFocus={autoFocus && !locked}
            aria-haspopup={locked ? "dialog" : undefined}
            onClick={locked ? upgrade : undefined}
            onChange={e => { if (!locked) onChange(e.target.value); }}
            onKeyDown={e => {
              if (locked) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); upgrade(); } return; }
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!off && hasInput) onSend(); }
            }}
            style={{ all: "unset", alignSelf: "stretch", width: "100%", minHeight: 21, maxHeight: 200, minWidth: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", overflow: "hidden auto", resize: "none", color: C.text, font: `400 15px/20px ${FONT}`, letterSpacing: "-.3px", cursor: locked ? "pointer" : "text" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", alignSelf: "stretch", width: "100%", minHeight: 24, flexShrink: 0 }}>
          <button type="button" aria-label="Voice input" disabled={off} style={{ all: "unset", boxSizing: "border-box", cursor: off ? "not-allowed" : "pointer", display: "flex", width: 22, height: 22, justifyContent: "center", alignItems: "center", borderRadius: "50%", color: C.text }}>
            <Ico d={P.mic} w={10} h={15} style={{ width: 10, height: 14.5, transform: "translateY(3px)" }} />
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {locked && <Btn variant="primary" size="small" onClick={upgrade}>Upgrade</Btn>}
            <button type="button" aria-label="Send" disabled={off} onClick={() => { if (!off && hasInput) onSend(); }}
              style={{ all: "unset", boxSizing: "border-box", cursor: off ? "not-allowed" : "pointer", display: "flex", width: 22, height: 22, justifyContent: "center", alignItems: "center", flexShrink: 0, borderRadius: "50%",
                ...(hasInput && !off ? { border: "1px solid transparent", background: C.primary, color: C.onPrimary } : { border: `1px solid ${C.baseBorder}`, background: "rgb(243 242 241)", color: C.text }) }}>
              <Ico d={P.send} w={11} h={13} style={{ width: 10.503, height: 12.502 }} />
            </button>
          </div>
        </div>
      </div>
      <p style={{ width: "100%", margin: "8px 0 0", textAlign: "center", color: C.text3, font: `400 12px/16px ${FONT}` }}>{DISCLAIMER}</p>
    </div>
  );
}

/** PromptBarWrapper: the usage notice tucked under the raised prompt (ConversationEmpty). */
function PromptDock({ locked, toast, children }: { locked: boolean; toast?: ReactNode; children: ReactNode }) {
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", width: `min(${COL}px, 100%)` }}>
      {locked && (
        <div role="status" style={{ position: "relative", alignSelf: "stretch", marginInline: "25%", marginBottom: -12, padding: "4px 8px 16px", borderRadius: "12px 12px 0 0",
          border: `.5px solid ${C.warnBorder}`, borderBottom: "none", background: C.warnBg, color: C.warnText, font: `400 10px/16px ${FONT}`, textAlign: "center", pointerEvents: "none" }}>
          {LOCK_LINE}
        </div>
      )}
      {toast}
      <div style={{ position: "relative", display: "flex", justifyContent: "center", width: "100%", ...(locked ? { zIndex: 2, overflow: "hidden", borderRadius: 16 } : {}) }}>
        <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "center", width: "100%" }}>{children}</div>
      </div>
    </div>
  );
}

/* ---------- History list (ConversationList + ConversationListItem) ---------- */
function ListItem({ chat, active, showActions, menuOpen, highlighted, onHover, onSelect, onRename, onMenu, onDelete }: {
  chat: Chat; active: boolean; showActions: boolean; menuOpen: boolean; highlighted: boolean;
  onHover: (id: string | null) => void; onSelect: () => void; onRename: () => void; onMenu: (open: boolean) => void; onDelete: () => void;
}) {
  const trig = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    if (!menuOpen) { setPos(null); return; }
    const r = trig.current?.getBoundingClientRect(); if (!r) return;
    const h = 96, below = window.innerHeight - r.bottom - 16;
    setPos({ left: r.left, top: below < h ? r.top - 8 - h : r.bottom + 8 });
  }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onMenu(false); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [menuOpen, onMenu]);
  const small: React.CSSProperties = { all: "unset", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 20, height: 20, borderRadius: 999, cursor: "pointer", color: C.text };
  return (
    <div className="bza-item" data-active={active} data-menu={menuOpen || highlighted} onMouseEnter={() => onHover(chat.id)} onMouseLeave={() => onHover(null)}
      style={{ position: "relative", display: "flex", height: 36, padding: "8px 12px", alignItems: "center", gap: 10, alignSelf: "stretch", borderRadius: 12, flexShrink: 0 }}>
      <button type="button" aria-current={active ? "true" : undefined} aria-label={chat.title} onClick={onSelect}
        style={{ all: "unset", boxSizing: "border-box", position: "absolute", inset: 0, zIndex: 0, display: "flex", alignItems: "center", padding: "8px 68px 8px 12px", cursor: "pointer" }}>
        <span title={chat.title} style={{ width: "100%", minWidth: 0, overflow: "hidden", color: C.text, textOverflow: "ellipsis", whiteSpace: "nowrap", font: `400 15px/20px ${FONT}` }}>{chat.title}</span>
      </button>
      <div style={{ display: "flex", alignItems: "center", alignSelf: "stretch", gap: 4, flexShrink: 0, marginLeft: "auto", opacity: showActions ? 1 : 0, pointerEvents: showActions ? "auto" : "none", transition: "opacity 120ms ease", position: "relative", zIndex: 1 }}>
        <button type="button" aria-label="Rename thread" className="bza-act" style={small} onClick={e => { e.stopPropagation(); onMenu(false); onRename(); }}><Ico d={P.edit} /></button>
        <button ref={trig} type="button" aria-label="Thread options" aria-expanded={menuOpen} style={{ ...small, background: C.drop2 }} onClick={e => { e.stopPropagation(); onMenu(!menuOpen); }}><Ico d={P.more} w={10} h={2} /></button>
      </div>
      {menuOpen && (
        <>
          <button type="button" aria-label="Close thread options" onClick={e => { e.stopPropagation(); onMenu(false); }} style={{ all: "unset", position: "fixed", inset: 0, zIndex: 1090, cursor: "default" }} />
          <div style={{ position: "fixed", zIndex: 1091, top: pos?.top ?? -9999, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden", display: "flex", width: 153, padding: 8, flexDirection: "column", justifyContent: "center", alignItems: "flex-start",
            borderRadius: 16, border: `.5px solid ${C.drop1b}`, background: C.neutral, boxShadow: "0 3px 10px 0 rgb(0 0 0 / 7%)", backdropFilter: "blur(11.5px)" }}>
            {([["Rename", P.edit, onRename], ["Delete", P.del, onDelete]] as const).map(([label, d, fn]) => (
              <button key={label} type="button" className="bza-mi" onClick={e => { e.stopPropagation(); onMenu(false); fn(); }}
                style={{ all: "unset", boxSizing: "border-box", display: "flex", padding: 8, justifyContent: "center", alignItems: "center", gap: 8, alignSelf: "stretch", width: "100%", borderRadius: 8, cursor: "pointer" }}>
                <Ico d={d} />
                <span style={{ flex: "1 0 0", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "inherit", font: `400 12px/16px ${FONT}` }}>{label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function HistoryPanel({ chats, activeId, compact, onSelect, onClose, onRename, onDelete }: {
  chats: Chat[]; activeId: string | null; compact: boolean; onSelect: (id: string) => void; onClose?: () => void;
  onRename: (c: Chat) => void; onDelete: (c: Chat) => void;
}) {
  const [q, setQ] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const qq = q.trim().toLowerCase();
  const shown = qq ? chats.filter(c => c.title.toLowerCase().includes(qq)) : chats;
  return (
    <aside style={{ position: "relative", zIndex: 1, flex: compact ? "1 1 auto" : `0 0 ${PANEL_W}px`, width: compact ? "100%" : PANEL_W, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, height: "100%", overflow: "hidden",
      borderRadius: compact ? 24 : "24px 0 0 24px", background: C.raise3 }}>
      <div style={{ display: "flex", width: "100%", padding: "16px 20px", justifyContent: "space-between", alignItems: "center", background: `linear-gradient(0deg, rgb(240 235 235 / 0%) 0%, ${C.raise3} 50.68%)` }}>
        {onClose && (
          <button type="button" aria-label="Close conversation history" onClick={onClose} style={{ all: "unset", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer", marginRight: 4 }}>
            <Ico d={P.history} fill={C.text} />
          </button>
        )}
        <h2 style={{ flex: "1 0 0", minWidth: 0, margin: 0, padding: 0, color: C.text, font: `300 22px/32px ${FONT}` }}>Ask Breezy</h2>
      </div>
      <label style={{ display: "flex", padding: 12, alignItems: "center", gap: 12, alignSelf: "stretch", margin: "0 16px", borderRadius: 9999, background: "rgb(243 242 241 / 80%)" }}>
        <Ico d={P.search} fill={C.text} />
        <input className="bza-search" type="text" placeholder="Search" aria-label="Search conversations" value={q} onChange={e => setQ(e.target.value)}
          style={{ all: "unset", flex: "1 0 0", minWidth: 0, font: `400 15px/20px ${FONT}`, color: C.text }} />
      </label>
      <div className="bza-noscroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2, alignSelf: "stretch", padding: "0 16px 24px" }}>
        {shown.map(c => (
          <ListItem key={c.id} chat={c} active={c.id === activeId} menuOpen={menu === c.id} highlighted={false}
            showActions={hovered === c.id || (hovered === null && c.id === activeId) || menu === c.id}
            onHover={id => { setHovered(id); if (id !== null && id !== menu) setMenu(null); }}
            onSelect={() => { setMenu(null); onSelect(c.id); }}
            onMenu={open => setMenu(open ? c.id : null)}
            onRename={() => onRename(c)} onDelete={() => onDelete(c)} />
        ))}
        {shown.length === 0 && <div style={{ font: `400 14px ${FONT}`, color: C.text2, textAlign: "center", padding: "32px 16px" }}>No conversations match your search.</div>}
      </div>
    </aside>
  );
}

/* ---------- Rename / Delete modals (RenameThreadModal, DeleteThreadModal) ---------- */
function Modal({ width, radius, onClose, children }: { width: number; radius: number; onClose: () => void; children: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  return (
    <div onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 1200, background: "rgb(13 12 12 / 70%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: `min(${width}px, calc(100vw - 32px))`, borderRadius: radius, background: C.neutral, boxShadow: "0 8px 40px rgb(0 0 0 / 22%)", overflow: "hidden" }}>{children}</div>
    </div>
  );
}
function RenameModal({ title, onClose, onSave }: { title: string; onClose: () => void; onSave: (t: string) => void }) {
  const [v, setV] = useState(title);
  const ok = v.trim().length > 0;
  return (
    <Modal width={480} radius={16} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", padding: "32px 32px 28px" }}>
        <p style={{ margin: "0 0 16px", font: `400 18px/1.2 ${FONT}`, color: C.text }}>Rename Thread</p>
        <input autoFocus aria-label="Thread name" value={v} maxLength={120} placeholder="Thread title" onChange={e => setV(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && ok) onSave(v.trim()); }}
          onFocus={e => (e.currentTarget.style.borderColor = C.inputActive)} onBlur={e => (e.currentTarget.style.borderColor = C.inputBorder)}
          style={{ width: "100%", margin: "0 0 24px", padding: "12px 16px", border: `1.5px solid ${C.inputBorder}`, borderRadius: 10, background: C.inputBg, outline: "none", font: `400 15px/20px ${FONT}`, color: C.text }} />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Btn variant="tertiary" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" disabled={!ok} onClick={() => ok && onSave(v.trim())}>Save</Btn>
        </div>
      </div>
    </Modal>
  );
}
function DeleteModal({ title, onClose, onConfirm }: { title: string; onClose: () => void; onConfirm: () => void }) {
  return (
    <Modal width={420} radius={24} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 20 }}>
        <h3 style={{ margin: 0, font: `400 18px/24px ${FONT}`, color: C.text }}>Delete conversation?</h3>
        <p style={{ margin: 0, font: `400 15px/20px ${FONT}`, color: C.text2 }}>
          The following conversation will be permanently deleted <strong style={{ fontWeight: 700, color: C.text }}>{title}</strong>
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
          <Btn variant="tertiary" onClick={onClose}>Cancel</Btn>
          <Btn variant="destructive" onClick={onConfirm}>Delete</Btn>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- The page ---------- */
export function AssistantPage({ left, name }: { left: number; name: string }) {
  const { planOn } = useEntitlements();
  const locked = !planOn;
  const [chats, setChats] = useState<Chat[]>(CHATS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<Chat | null>(null);
  const [deleting, setDeleting] = useState<Chat | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [subtitle, setSubtitle] = useState("Let's line up your deals");
  const scroller = useRef<HTMLDivElement>(null);

  // Viewport compact flag (useAssistantCompactLayout): under 1050 px the history becomes an overlay.
  useLayoutEffect(() => {
    const mq = window.matchMedia(`(max-width: ${COLLAPSE_AT}px)`);
    const sync = () => { setCompact(mq.matches); setShowHistory(!mq.matches); };
    sync(); mq.addEventListener("change", sync); return () => mq.removeEventListener("change", sync);
  }, []);
  // Greeting: time of day + the subtitle pool, refreshed every minute (Greeting.tsx).
  useEffect(() => {
    const r = () => { const d = new Date(); setNow(d); setSubtitle(subtitleFor(d)); };
    r(); const t = setInterval(r, 60_000); return () => clearInterval(t);
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const chat = chats.find(c => c.id === activeId) ?? null;
  const msgCount = chat?.msgs.length ?? 0;
  // ConversationThread: pin to the bottom on a new thread / message, and keep pinned while the
  // column resizes (the reply preview growing the prompt) unless the user scrolled up.
  const stick = useRef(true);
  useLayoutEffect(() => { const el = scroller.current; if (el) { el.scrollTop = el.scrollHeight; stick.current = true; } }, [activeId, msgCount, busy]);
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const onScroll = () => { stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };
    const ro = new ResizeObserver(() => { if (stick.current) el.scrollTop = el.scrollHeight; });
    ro.observe(el); if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", onScroll); };
  }, [activeId]);

  const select = (id: string) => { setActiveId(id); setPrompt(""); setReply(null); setToast(null); if (compact) setShowHistory(false); };
  const newChat = () => { setActiveId(null); setPrompt(""); setReply(null); setShowHistory(!compact); };

  const send = useCallback(() => {
    const text = prompt.trim();
    if (!text || busy || locked) return;
    const quoted = reply ?? undefined;
    let id = activeId;
    const userMsg: Msg = { id: mid(), role: "user", content: text, quoted };
    const thinking: Msg = { id: mid(), role: "ai", content: "", thinking: true };
    if (!id) {
      id = `c${Date.now()}`;
      const title = text.length > 48 ? `${text.slice(0, 48).trim()}…` : text;
      setChats(cs => [{ id: id!, title, msgs: [userMsg, thinking] }, ...cs]);
      setActiveId(id);
    } else {
      const at = id;
      setChats(cs => cs.map(c => c.id === at ? { ...c, msgs: [...c.msgs, userMsg, thinking] } : c));
    }
    setPrompt(""); setReply(null); setBusy(true);
    const at = id;
    window.setTimeout(() => {
      setChats(cs => cs.map(c => c.id === at ? { ...c, msgs: c.msgs.map(m => m.id === thinking.id ? { ...m, thinking: false, content: cannedReply(text) } : m) } : c));
      setBusy(false);
    }, 1800);
  }, [prompt, busy, locked, reply, activeId]);

  const historyOpen = showHistory;
  const isThread = chat != null;
  const bar = (
    <PromptBar value={prompt} onChange={setPrompt} onSend={send} locked={locked} disabled={busy}
      replyPreview={reply} onDismissReply={() => setReply(null)} autoFocus={!isThread} />
  );

  return (
    <div data-ai-page="" className="bza" style={{ position: "fixed", left, top: 0, right: 0, bottom: 0, zIndex: 60, background: "var(--nav-bg)", color: C.text, transition: "left .45s cubic-bezier(.2,.8,.2,1)", animation: "bzaIn .38s cubic-bezier(.2,.8,.2,1) backwards" }}>
      <style>{CSS}</style>
      {/* PanelOuter */}
      <div style={{ position: "relative", isolation: "isolate", display: "flex", width: "100%", height: "100%", minHeight: 0, overflow: "hidden" }}>
        {/* MiddlePanelLayer: the raise-3 ground behind the history and the main card */}
        {!compact && <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 0, background: C.raise3, borderRadius: "24px 0 0 24px", pointerEvents: "none", opacity: historyOpen ? 1 : 0, transition: `opacity 260ms ${EASE}` }} />}
        {/* HistoryPanelShell */}
        <div inert={historyOpen ? undefined : true} style={compact
          ? { position: "absolute", inset: 0, zIndex: 2, width: "100%", height: "100%", overflow: "hidden", opacity: historyOpen ? 1 : 0, pointerEvents: historyOpen ? "auto" : "none", transform: historyOpen ? "none" : "translateX(-100%)", transition: `transform 260ms ${EASE}, opacity 260ms ease` }
          // zIndex 2: the row menu (position fixed) paints over the main card
          : { position: "relative", zIndex: 2, flex: "0 0 auto", width: historyOpen ? PANEL_W : 0, height: "100%", overflow: "hidden", opacity: historyOpen ? 1 : 0, pointerEvents: historyOpen ? "auto" : "none", transition: `width 260ms ${EASE}, opacity 260ms ease` }}>
          <HistoryPanel chats={chats} activeId={activeId} compact={compact} onSelect={select} onClose={compact ? () => setShowHistory(false) : undefined}
            onRename={setRenaming} onDelete={setDeleting} />
        </div>

        {/* MainArea */}
        <div style={{ position: "relative", zIndex: 1, flex: 1, minWidth: 0, height: "100%", display: "flex", flexDirection: "column", borderRadius: "20px 19px 19px 20px", overflow: "hidden", background: C.neutral }}>
          {!isThread && (
            // EmptyThreadBackground
            <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", borderRadius: "inherit", overflow: "hidden", background: C.neutral }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src="/ai/ai-assistant-background.png" draggable={false} decoding="async" style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "top right" }} />
            </div>
          )}
          {isThread ? (
            <div style={{ position: "relative", display: "flex", flexDirection: "column", flex: "1 0 0", alignSelf: "stretch", minHeight: 0, width: "100%" }}>
              {/* AssistantThreadHeader */}
              <div style={{ display: "flex", height: 79, padding: compact ? "16px" : "16px 20px", alignItems: "center", gap: 12, flexShrink: 0, alignSelf: "stretch", width: "100%", borderBottom: `.5px solid ${C.drop2b}` }}>
                <button type="button" aria-label="Toggle conversation history" aria-expanded={historyOpen} onClick={() => setShowHistory(v => !v)}
                  style={{ all: "unset", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, flexShrink: 0, cursor: "pointer" }}>
                  <Ico d={P.history} fill={C.text} />
                </button>
                <span style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0, height: 32, color: C.text2, font: `700 15px/20px ${FONT}`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{chat.title}</span>
                <div style={{ marginLeft: "auto", flexShrink: 0 }}>
                  <Btn variant="tertiary" onClick={newChat}><Ico d={P.newChat} fill={C.text} />New chat</Btn>
                </div>
              </div>
              {/* ScrollArea / MessagesInner */}
              <div ref={scroller} className="bza-noscroll" style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "1 0 0", alignSelf: "stretch", overflowY: "auto", width: "100%", minHeight: 0, padding: "0 16px" }}>
                <div style={{ display: "flex", width: "100%", maxWidth: COL, padding: compact ? "20px 16px" : 20, flexDirection: "column", alignItems: "stretch", gap: 20, alignSelf: "center" }}>
                  {chat.msgs.map(m => m.role === "user" ? (
                    <div key={m.id} style={{ display: "inline-flex", flexDirection: "column", alignSelf: "flex-end", width: "max-content", maxWidth: "100%", padding: 12, justifyContent: "center", alignItems: "stretch", gap: 10, borderRadius: "20px 20px 4px", background: C.tan, color: C.text, font: `400 15px/20px ${FONT}`, textAlign: "left", whiteSpace: "pre-wrap", overflowWrap: "break-word" }}>
                      {m.quoted && (
                        <div style={{ width: "100%", marginBottom: 8, padding: "6px 10px", borderLeft: `3px solid ${C.drop2b}`, borderRadius: 8, background: "rgba(243,242,241,.16)", overflow: "hidden" }}>
                          <div title={m.quoted} style={{ color: C.text2, font: `400 12px/16px ${FONT}`, maxHeight: 48, overflow: "hidden", whiteSpace: "normal", overflowWrap: "anywhere", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 3 }}>{m.quoted}</div>
                        </div>
                      )}
                      {m.content}
                    </div>
                  ) : (
                    <div key={m.id} style={{ alignSelf: "stretch", width: "100%" }}>
                      {m.thinking ? <Thinking /> : <Markdown content={m.content} />}
                      {!m.thinking && m.content.trim() && (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%", marginTop: 8 }}>
                          <MessageActions content={m.content} onCopied={() => setToast("Copied to clipboard")}
                            onReply={() => { if (locked) { upgrade(); return; } setReply(plain(m.content)); setPrompt(""); }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {/* ThreadFooter */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", alignSelf: "stretch", flexShrink: 0, padding: "0 16px 32px" }}>
                <PromptDock locked={locked} toast={toast ? <Toast message={toast} placement="above" /> : undefined}>{bar}</PromptDock>
              </div>
            </div>
          ) : (
            <div style={{ position: "relative", display: "flex", flexDirection: "column", flex: "1 0 0", alignSelf: "stretch", minHeight: 0, width: "100%" }}>
              {/* EmptyCenter: Greeting + prompt */}
              <div style={{ position: "relative", zIndex: 1, flex: 1, minHeight: 0, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: locked ? 8 : 54, padding: "0 24px 40px" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
                  <span aria-hidden="true" style={{ display: "inline-flex", width: 37.731, height: 37.731, flexShrink: 0 }}><BrandMark size={37.731} /></span>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <h1 style={{ margin: 0, padding: 0, minHeight: 32, color: C.text, textAlign: "center", font: `300 26px/32px ${FONT}` }}>{now ? greetingTitle(name, now) : ""}</h1>
                    <p style={{ margin: 0, padding: 0, color: C.text2, textAlign: "center", font: `400 15px/20px ${FONT}` }}>{subtitle}</p>
                  </div>
                </div>
                <PromptDock locked={locked}>{bar}</PromptDock>
              </div>
              {toast && <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, zIndex: 1100, display: "flex", justifyContent: "center", pointerEvents: "none" }}><Toast message={toast} placement="inline" /></div>}
            </div>
          )}
        </div>
      </div>

      {renaming && <RenameModal title={renaming.title} onClose={() => setRenaming(null)}
        onSave={t => { const id = renaming.id; setChats(cs => cs.map(c => c.id === id ? { ...c, title: t } : c)); setRenaming(null); setToast("Thread has been renamed"); }} />}
      {deleting && <DeleteModal title={deleting.title} onClose={() => setDeleting(null)}
        onConfirm={() => { const id = deleting.id; setChats(cs => cs.filter(c => c.id !== id)); if (activeId === id) newChat(); setDeleting(null); setToast("Thread has been deleted"); }} />}
    </div>
  );
}
