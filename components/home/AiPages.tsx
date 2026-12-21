"use client";
// AI Notes and Assistant (21 Dec, William): the two AI places, with dummy content, gated with
// the Agents Pro paywall. Modelled on the Breezy web app (Breezy-Technologies/breezy:
// app/(dashboard)/ai-notes/AiNotesPageClient.tsx, app/(dashboard)/assistant/*): AI Notes is a
// recordings list beside the note (Summary / Transcript) with "Ask Breezy" in a side panel;
// Assistant is the chat history beside the conversation and the prompt bar.
// The gate is the production pattern (assistant/components/PromptBar.tsx +
// AssistantUsageLimitNotice.tsx): without a trial or plan, everything already there stays
// readable (old notes, transcripts, past chats), but writing anything new is blocked: the
// input goes read-only under a strip, the send button becomes "Upgrade", and the field or the
// button opens the Agents Pro paywall. Starting a recording ("Record", "Join with AI") does too.
import { useEffect, useMemo, useRef, useState } from "react";
import { paywall, useEntitlements } from "@/lib/billing";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)", PAPER = "rgb(253,252,252)", CLAY = "rgb(147,89,75)", LINE = "rgba(13,12,12,.08)";
const PURPLE = "rgb(108,72,180)";
const ago = (d: number) => { const t = new Date(); t.setDate(t.getDate() - d); return t; };
const day = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
const hm = (d: Date, h: number, m: number) => { const x = new Date(d); x.setHours(h, m); return x.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };

/** The paywall every AI write opens (generic, as everywhere since the 16 Dec sync). */
const upgrade = () => paywall.open({ kind: "offer" });

/* ---------- The shared page frame (as the Reports page: over the map, the map kept underneath) ---------- */
function Frame({ left, title, sub, actions, children }: { left: number; title: string; sub: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-ai-page="" style={{ position: "fixed", left, top: 0, right: 0, bottom: 0, zIndex: 60, padding: 8, paddingLeft: 0, background: "var(--nav-bg)", transition: "left .45s cubic-bezier(.2,.8,.2,1)", animation: "aiIn .38s cubic-bezier(.2,.8,.2,1) both" }}>
      <style>{`@keyframes aiIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        body:has([data-ai-page]) [data-create-intro]{display:none!important}
        .ai-row{transition:background .15s}.ai-row:hover{background:rgba(13,12,12,.04)}
        @keyframes aiDot{0%,80%,100%{opacity:.25}40%{opacity:1}}`}</style>
      <div style={{ height: "100%", display: "flex", flexDirection: "column", borderRadius: 24, background: PAPER, boxShadow: `inset 0 0 0 1px ${LINE}`, overflow: "hidden" }}>
        <div style={{ flex: "none", display: "flex", alignItems: "center", gap: 12, padding: "24px 32px 18px", borderBottom: `1px solid ${LINE}` }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ margin: 0, font: "300 30px/38px var(--font-sans)", letterSpacing: "-.01em", color: INK }}>{title}</h1>
            <span style={{ font: "400 14px/20px var(--font-sans)", color: MUTED }}>{sub}</span>
          </div>
          {actions}
        </div>
        <div style={{ flex: 1, minHeight: 0, display: "flex" }}>{children}</div>
      </div>
    </div>
  );
}

/* ---------- The composer, open or gated (production's PromptBar pattern) ---------- */
export function Composer({ placeholder, locked, lockLine, onSend, autoFocus }: { placeholder: string; locked: boolean; lockLine: string; onSend: (t: string) => void; autoFocus?: boolean }) {
  const [v, setV] = useState("");
  const send = () => { const t = v.trim(); if (!t) return; onSend(t); setV(""); };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, borderRadius: 22, background: "#fff", boxShadow: "0 0 0 1px rgba(13,12,12,.1), 0 8px 24px rgba(30,18,12,.06)", overflow: "hidden" }}>
      {locked && (
        // The strip above the input (production: "You are out of messages. Come back tomorrow").
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 16px", background: "rgb(250,244,241)", boxShadow: `inset 0 -1px 0 ${LINE}`, font: "400 13px/18px var(--font-sans)", color: CLAY }}>
          <i className="ph-bold ph-lock-simple" style={{ fontSize: 14 }} /><span style={{ flex: 1 }}>{lockLine}</span>
        </div>
      )}
      <div onClick={locked ? upgrade : undefined} style={{ display: "flex", alignItems: "flex-end", gap: 10, padding: "12px 12px 12px 18px", cursor: locked ? "pointer" : "text" }}>
        <textarea value={v} readOnly={locked} autoFocus={autoFocus && !locked} rows={1} placeholder={placeholder}
          onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!locked) send(); } }}
          style={{ flex: 1, minWidth: 0, minHeight: 26, maxHeight: 140, resize: "none", border: "none", outline: "none", background: "none", padding: "6px 0", font: "400 16px/24px var(--font-sans)", color: locked ? MUTED : INK, cursor: locked ? "pointer" : "text" }} />
        {locked ? (
          <button onClick={e => { e.stopPropagation(); upgrade(); }} className="btn-dark" style={{ flex: "none", height: 40, padding: "0 16px", fontSize: 14, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <i className="ph-fill ph-sparkle" style={{ fontSize: 14 }} />Upgrade
          </button>
        ) : (
          <button onClick={send} disabled={!v.trim()} aria-label="Send" style={{ flex: "none", width: 40, height: 40, border: "none", borderRadius: 9999, background: v.trim() ? INK : "rgba(18,18,18,.12)", color: "#fff", cursor: v.trim() ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="ph-bold ph-arrow-up" style={{ fontSize: 17 }} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- A chat thread (Assistant and Ask Breezy) ---------- */
type Msg = { who: "me" | "ai"; text: string };
function Thread({ msgs, typing }: { msgs: Msg[]; typing?: boolean }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs.length, typing]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {msgs.map((m, i) => m.who === "me" ? (
        <div key={i} style={{ alignSelf: "flex-end", maxWidth: "78%", padding: "10px 16px", borderRadius: "20px 20px 6px 20px", background: "rgb(241,238,237)", font: "400 15px/22px var(--font-sans)", color: INK, whiteSpace: "pre-wrap" }}>{m.text}</div>
      ) : (
        <div key={i} style={{ display: "flex", gap: 12, maxWidth: "92%" }}>
          <span style={{ flex: "none", width: 28, height: 28, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(108,72,180,.12)", color: PURPLE }}><i className="ph-fill ph-sparkle" style={{ fontSize: 15 }} /></span>
          <div style={{ font: "400 15px/24px var(--font-sans)", color: INK, whiteSpace: "pre-wrap" }}>{m.text}</div>
        </div>
      ))}
      {typing && <div style={{ display: "flex", gap: 5, paddingLeft: 40 }}>{[0, 1, 2].map(i => <span key={i} style={{ width: 7, height: 7, borderRadius: 9, background: MUTED, animation: `aiDot 1.2s ${i * .15}s infinite` }} />)}</div>}
      <div ref={end} />
    </div>
  );
}
const canned = (q: string) =>
  `Here's what I found for "${q.slice(0, 60)}${q.length > 60 ? "…" : ""}".\n\nIn Silver Lake, 14 homes sold in the last 90 days at a median of $1,265,000 ($812/ft²), up 3.4% on the quarter. Three active listings near your saved search look underpriced against those sales. Want me to run comps on one of them?`;

/* ====================== AI Notes ====================== */
type Note = { id: string; title: string; d: number; h: number; m: number; mins: number; src: "In person" | "Zoom" | "Google Meet"; who: string[]; summary: { h: string; items: string[] }[]; transcript: [string, string][] };
const NOTES: Note[] = [
  { id: "n1", title: "Listing consult · 1467 Occidental Blvd", d: 0, h: 10, m: 30, mins: 42, src: "In person", who: ["James Carter", "Dana Whitfield"],
    summary: [
      { h: "Key points", items: ["Dana wants to list in early February, ahead of the spring market.", "She's weighing a light remodel (kitchen, floors) against selling as is.", "Comparable sales on the block closed between $1.38m and $1.52m."] },
      { h: "Action items", items: ["James: run comps and an ROI report on the remodel option by Friday.", "Dana: send the 2019 permit for the back addition.", "Book the photographer for the week of Jan 20."] },
    ],
    transcript: [["James Carter", "Thanks for having me over. Let's start with your timing: you mentioned February?"], ["Dana Whitfield", "Yes, ideally before the spring rush. My sister sold in March last year and the competition was brutal."], ["James Carter", "That makes sense. The last three sales on your block closed between 1.38 and 1.52."], ["Dana Whitfield", "Would a new kitchen push us to the top of that?"], ["James Carter", "Possibly. I'll run the numbers on a light remodel so we can compare it with selling as is."]] },
  { id: "n2", title: "Buyer call · Maya Chen", d: 0, h: 9, m: 0, mins: 18, src: "Zoom", who: ["James Carter", "Maya Chen"],
    summary: [
      { h: "Key points", items: ["Budget up to $1.4m, pre-approved.", "Wants 3 beds, a yard, walking distance to the reservoir.", "Open to a fixer if the lot has room to build."] },
      { h: "Action items", items: ["Save a search for Silver Lake with alerts on.", "Send three underbuilt lots by Thursday."] },
    ],
    transcript: [["Maya Chen", "We'd love to be near the reservoir, we walk there every weekend."], ["James Carter", "Great, and you said a fixer is fine if there's room to grow?"], ["Maya Chen", "Exactly. We'd rather build than overpay for a finished house."]] },
  { id: "n3", title: "Open house debrief · 3016 Effie St", d: 1, h: 17, m: 15, mins: 26, src: "In person", who: ["James Carter", "Priya Raman"],
    summary: [
      { h: "Key points", items: ["41 groups through the door, 6 asked for disclosures.", "Feedback: price feels right, the second bath needs work."] },
      { h: "Action items", items: ["Follow up with the 6 groups by Monday.", "Get a contractor quote for the bath."] },
    ],
    transcript: [["Priya Raman", "Busy one! Forty-one groups by my count."], ["James Carter", "And six asked for disclosures, which is a good sign."]] },
  { id: "n4", title: "Team pipeline review", d: 2, h: 11, m: 0, mins: 35, src: "Google Meet", who: ["James Carter", "Priya Raman", "Tom Alvarez"],
    summary: [{ h: "Key points", items: ["4 listings in escrow, 2 closing before year end.", "Expired listings in Echo Park are the best source of new sellers this month."] }, { h: "Action items", items: ["Tom: call the 5 expired listings flagged on the map.", "James: prepare the January market update."] }],
    transcript: [["Tom Alvarez", "The expired ones in Echo Park keep coming up on the radar."], ["James Carter", "Let's call them this week, before someone else does."]] },
  { id: "n5", title: "Seller follow-up · Marisol Ortega", d: 3, h: 14, m: 45, mins: 12, src: "Zoom", who: ["James Carter", "Marisol Ortega"],
    summary: [{ h: "Key points", items: ["Marisol isn't ready to sell until spring.", "Interested in what an ADU would add to the value."] }, { h: "Action items", items: ["Send the Max build report for her lot.", "Check in again mid-January."] }],
    transcript: [["Marisol Ortega", "I'm not ready yet, maybe in spring."], ["James Carter", "Understood. Would it help to see what an ADU could add first?"]] },
];
const UPCOMING = [
  { t: "Listing appointment · 2240 Lake View Ave", d: -1, h: 10, m: 0, src: "In person" },
  { t: "Buyer tour prep · Maya Chen", d: -1, h: 15, m: 30, src: "Zoom" },
  { t: "Weekly team sync", d: -2, h: 9, m: 0, src: "Google Meet" },
];

export function NotesPage({ left }: { left: number }) {
  const { planOn } = useEntitlements();
  const locked = !planOn;
  const [tab, setTab] = useState<"rec" | "up">("rec");
  const [sel, setSel] = useState(NOTES[0].id);
  const [view, setView] = useState<"summary" | "transcript">("summary");
  const [ask, setAsk] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const n = NOTES.find(x => x.id === sel)!;
  const groups = useMemo(() => { const g = new Map<number, Note[]>(); NOTES.forEach(x => g.set(x.d, [...(g.get(x.d) || []), x])); return [...g.entries()]; }, []);
  const label = (d: number) => d === 0 ? "Today" : d === 1 ? "Yesterday" : day(ago(d));
  const sendAsk = (t: string) => { setMsgs(m => [...m, { who: "me", text: t }]); setTyping(true); setTimeout(() => { setTyping(false); setMsgs(m => [...m, { who: "ai", text: `From your notes: Dana Whitfield wants to list 1467 Occidental Blvd in early February, and you owe her comps and an ROI report on a light remodel by Friday. Maya Chen is pre-approved to $1.4m and open to a fixer near the reservoir.` }]); }, 1200); };
  return (
    <Frame left={left} title="AI Notes" sub={`${NOTES.length} recordings · summaries and transcripts of your meetings`}
      actions={<>
        <button onClick={() => setAsk(v => !v)} className="btn-soft" style={{ height: 40, padding: "0 16px", fontSize: 14, display: "inline-flex", alignItems: "center", gap: 6 }}><i className="ph-fill ph-sparkle" style={{ color: PURPLE }} />Ask Breezy</button>
        <button onClick={locked ? upgrade : undefined} className="btn-dark" style={{ height: 40, padding: "0 16px", fontSize: 14, display: "inline-flex", alignItems: "center", gap: 6 }}>
          {locked ? <i className="ph-bold ph-lock-simple" /> : <i className="ph-fill ph-record" style={{ color: "rgb(214,53,41)" }} />}Record a meeting
        </button>
      </>}>
      {/* List */}
      <div style={{ width: 380, flex: "none", display: "flex", flexDirection: "column", borderRight: `1px solid ${LINE}` }}>
        <div role="tablist" style={{ display: "flex", gap: 6, padding: "14px 20px 10px" }}>
          {([["rec", "Recordings"], ["up", "Upcoming"]] as const).map(([k, t]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} style={{ height: 34, padding: "0 14px", border: "none", borderRadius: 9999, cursor: "pointer", font: `${tab === k ? 700 : 400} 14px/18px var(--font-sans)`, background: tab === k ? INK : "rgba(13,12,12,.06)", color: tab === k ? "#fff" : INK }}>{t}</button>
          ))}
        </div>
        <div className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "0 12px 16px" }}>
          {tab === "rec" ? groups.map(([d, xs]) => (
            <div key={d}>
              <div style={{ padding: "14px 8px 6px", font: "700 13px/18px var(--font-sans)", color: INK }}>{label(d)}</div>
              {xs.map(x => (
                <button key={x.id} className="ai-row" onClick={() => setSel(x.id)}
                  style={{ width: "100%", display: "flex", flexDirection: "column", gap: 3, padding: "10px 10px", border: "none", borderRadius: 12, cursor: "pointer", textAlign: "left", background: sel === x.id ? "rgba(13,12,12,.06)" : "none" }}>
                  <span style={{ font: "700 14px/19px var(--font-sans)", color: INK }}>{x.title}</span>
                  <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{hm(ago(x.d), x.h, x.m)} · {x.mins} min · {x.src}</span>
                </button>
              ))}
            </div>
          )) : UPCOMING.map(u => (
            <div key={u.t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 10px", borderBottom: `1px solid ${LINE}` }}>
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ font: "700 14px/19px var(--font-sans)", color: INK }}>{u.t}</span>
                <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{day(ago(u.d))} · {hm(ago(u.d), u.h, u.m)} · {u.src}</span>
              </span>
              <button onClick={locked ? upgrade : undefined} className="btn-soft" style={{ flex: "none", height: 32, padding: "0 12px", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 5 }}>
                {locked && <i className="ph-bold ph-lock-simple" style={{ fontSize: 12 }} />}Join with AI
              </button>
            </div>
          ))}
        </div>
      </div>
      {/* Note */}
      <div className="no-scrollbar" style={{ flex: 1, minWidth: 0, overflowY: "auto", padding: "26px 40px 40px" }}>
        <div style={{ maxWidth: 760, display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 6, height: 26, padding: "0 10px", borderRadius: 9999, background: "rgba(13,12,12,.06)", font: "400 12px/16px var(--font-sans)", color: MUTED }}>
            <i className={`ph ph-${n.src === "In person" ? "microphone" : "video-camera"}`} />{n.src} · {label(n.d)}, {hm(ago(n.d), n.h, n.m)} · {n.mins} min
          </span>
          <h2 style={{ margin: 0, font: "400 26px/32px var(--font-sans)", letterSpacing: "-.01em", color: INK }}>{n.title}</h2>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: MUTED }}>{n.who.join(", ")}</span>
          <div role="tablist" style={{ display: "flex", gap: 20, boxShadow: `inset 0 -1px 0 ${LINE}` }}>
            {([["summary", "Summary"], ["transcript", "Transcript"]] as const).map(([k, t]) => (
              <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} style={{ height: 40, padding: 0, border: "none", background: "none", cursor: "pointer", font: `${view === k ? 700 : 400} 15px/20px var(--font-sans)`, color: view === k ? INK : MUTED, boxShadow: view === k ? `inset 0 -2px 0 ${INK}` : "none" }}>{t}</button>
            ))}
          </div>
          {view === "summary" ? n.summary.map(s => (
            <div key={s.h} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ font: "700 15px/20px var(--font-sans)", color: INK }}>{s.h}</span>
              <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6, font: "400 15px/23px var(--font-sans)", color: INK }}>{s.items.map(i => <li key={i}>{i}</li>)}</ul>
            </div>
          )) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {n.transcript.map(([w, t], i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ font: "700 13px/18px var(--font-sans)", color: MUTED }}>{w} · {hm(ago(n.d), n.h, n.m + i)}</span>
                  <span style={{ font: "400 15px/23px var(--font-sans)", color: INK }}>{t}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Ask Breezy (production: AskBreezyPanel) */}
      {ask && (
        <div style={{ width: 400, flex: "none", display: "flex", flexDirection: "column", borderLeft: `1px solid ${LINE}`, background: "rgb(251,250,249)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 18px", boxShadow: `inset 0 -1px 0 ${LINE}` }}>
            <span style={{ flex: 1, font: "700 15px/20px var(--font-sans)", color: INK }}>Ask Breezy</span>
            <button onClick={() => setMsgs([])} className="btn-ghost" style={{ height: 30, padding: "0 10px", border: "none", borderRadius: 9999, background: "none", cursor: "pointer", font: "400 13px/16px var(--font-sans)", color: MUTED }}>New chat</button>
            <button onClick={() => setAsk(false)} aria-label="Close" className="btn-ghost" style={{ width: 30, height: 30, border: "none", borderRadius: 9999, background: "none", cursor: "pointer" }}><i className="ph-bold ph-x" /></button>
          </div>
          <div className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: 18 }}>
            {msgs.length ? <Thread msgs={msgs} typing={typing} /> : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "40px 10px", textAlign: "center" }}>
                <span style={{ width: 44, height: 44, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(108,72,180,.12)", color: PURPLE }}><i className="ph-fill ph-sparkle" style={{ fontSize: 22 }} /></span>
                <span style={{ font: "700 16px/22px var(--font-sans)", color: INK }}>Fire any questions about your AI notes</span>
                <span style={{ font: "400 13px/19px var(--font-sans)", color: MUTED }}>"What did Dana want to change before listing?"</span>
              </div>
            )}
          </div>
          <div style={{ padding: 14 }}>
            <Composer placeholder="Search or Ask Breezy" locked={locked} lockLine="Asking Breezy about your notes needs Agents Pro" onSend={sendAsk} autoFocus />
          </div>
        </div>
      )}
    </Frame>
  );
}

/* ====================== Assistant ====================== */
type Chat = { id: string; title: string; d: number; msgs: Msg[] };
const CHATS: Chat[] = [
  { id: "c1", title: "Comps for 3016 Effie St", d: 0, msgs: [
    { who: "me", text: "What should 3016 Effie St list for?" },
    { who: "ai", text: "Based on 12 sold comps within a mile (median $827/ft²) and the home's 1,873 ft², a list price between $1.52m and $1.58m is well supported. The two closest matches, 1608 Rotary Dr and 1693 Rendall Pl, sold for $1.42m and $1.94m.\n\nWant me to open the comps on the map?" },
  ] },
  { id: "c2", title: "Underbuilt lots near the reservoir", d: 0, msgs: [
    { who: "me", text: "Find underbuilt lots near the Silver Lake reservoir under $1.4m." },
    { who: "ai", text: "I found 6 lots under $1.4m within half a mile of the reservoir that are at least 50% underbuilt. The strongest is 1767 McCollum St: 72% underbuilt with about 4,640 ft² left to build." },
  ] },
  { id: "c3", title: "Echo Park market update", d: 1, msgs: [
    { who: "me", text: "Write a short market update for Echo Park for my newsletter." },
    { who: "ai", text: "Echo Park, December: 9 homes sold this month at a median of $1.18m, up 2% on November. Days on market fell to 31. Inventory is tight going into the new year, which favours sellers who list in January." },
  ] },
  { id: "c4", title: "Follow-up email to Dana Whitfield", d: 2, msgs: [
    { who: "me", text: "Draft a follow-up to Dana after our listing consult." },
    { who: "ai", text: "Hi Dana,\n\nThank you for walking me through the house today. As promised, I'll send comps and an ROI view of the light remodel by Friday so you can compare it with selling as is.\n\nBest,\nJames" },
  ] },
  { id: "c5", title: "Expired listings in Echo Park", d: 4, msgs: [
    { who: "me", text: "Which listings expired in Echo Park this month?" },
    { who: "ai", text: "Five listings expired in Echo Park this month. Two have owners who bought more than 10 years ago, which makes them strong prospects." },
  ] },
];
const PROMPTS = ["Price a home from its address", "Find underbuilt lots in my area", "Write a market update", "Draft a follow-up to a seller"];
const greet = () => { const h = new Date().getHours(); return h < 5 ? "Late night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };

export function AssistantPage({ left, name }: { left: number; name: string }) {
  const { planOn } = useEntitlements();
  const locked = !planOn;
  const [chats, setChats] = useState(CHATS);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [typing, setTyping] = useState(false);
  const chat = chats.find(c => c.id === sel) || null;
  const send = (t: string) => {
    let id = sel;
    if (!id) { id = `c${Date.now()}`; setChats(cs => [{ id: id!, title: t.slice(0, 40), d: 0, msgs: [] }, ...cs]); setSel(id); }
    const at = id;
    setChats(cs => cs.map(c => c.id === at ? { ...c, msgs: [...c.msgs, { who: "me", text: t }] } : c));
    setTyping(true);
    setTimeout(() => { setTyping(false); setChats(cs => cs.map(c => c.id === at ? { ...c, msgs: [...c.msgs, { who: "ai", text: canned(t) }] } : c)); }, 1300);
  };
  const shown = chats.filter(c => c.title.toLowerCase().includes(q.trim().toLowerCase()));
  const lockLine = "New messages need Agents Pro. Your past chats stay here to read.";
  return (
    <Frame left={left} title="Assistant" sub="Ask anything about a property, an area or the market"
      actions={<button onClick={() => setSel(null)} className="btn-soft" style={{ height: 40, padding: "0 16px", fontSize: 14, display: "inline-flex", alignItems: "center", gap: 6 }}><i className="ph-bold ph-plus" />New chat</button>}>
      {/* History (production: ConversationList, "Ask Breezy") */}
      <div style={{ width: 300, flex: "none", display: "flex", flexDirection: "column", borderRight: `1px solid ${LINE}` }}>
        <div style={{ padding: "14px 16px 8px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, height: 38, padding: "0 12px", borderRadius: 12, background: "rgba(13,12,12,.05)" }}>
            <i className="ph ph-magnifying-glass" style={{ color: MUTED }} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "none", font: "400 14px/18px var(--font-sans)", color: INK }} />
          </label>
        </div>
        <div className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "0 8px 16px" }}>
          {shown.length ? shown.map(c => (
            <button key={c.id} className="ai-row" onClick={() => setSel(c.id)}
              style={{ width: "100%", display: "flex", flexDirection: "column", gap: 2, padding: "10px 10px", border: "none", borderRadius: 12, cursor: "pointer", textAlign: "left", background: sel === c.id ? "rgba(13,12,12,.06)" : "none" }}>
              <span style={{ font: "400 14px/19px var(--font-sans)", color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</span>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>{c.d === 0 ? "Today" : c.d === 1 ? "Yesterday" : day(ago(c.d))}</span>
            </button>
          )) : <span style={{ display: "block", padding: "12px 10px", font: "400 13px/18px var(--font-sans)", color: MUTED }}>No conversations match your search.</span>}
        </div>
      </div>
      {/* Conversation */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {chat ? (
          <>
            <div className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "28px 40px 20px" }}>
              <div style={{ maxWidth: 760, margin: "0 auto" }}><Thread msgs={chat.msgs} typing={typing} /></div>
            </div>
            <div style={{ padding: "0 40px 28px" }}><div style={{ maxWidth: 760, margin: "0 auto" }}>
              <Composer placeholder="Reply to Breezy" locked={locked} lockLine={lockLine} onSend={send} />
            </div></div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, padding: "0 40px 60px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center" }}>
              <span style={{ font: "300 34px/42px var(--font-sans)", letterSpacing: "-.01em", color: INK }}>{greet()} {name}</span>
              <span style={{ font: "400 16px/22px var(--font-sans)", color: MUTED }}>Let&apos;s line up your next deal.</span>
            </div>
            <div style={{ width: "100%", maxWidth: 680 }}>
              <Composer placeholder="How can I help you today?" locked={locked} lockLine={lockLine} onSend={send} autoFocus />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, maxWidth: 680 }}>
              {PROMPTS.map(p => <button key={p} onClick={() => locked ? upgrade() : send(p)} className="btn-soft" style={{ height: 34, padding: "0 14px", fontSize: 13 }}>{p}</button>)}
            </div>
          </div>
        )}
      </div>
    </Frame>
  );
}
