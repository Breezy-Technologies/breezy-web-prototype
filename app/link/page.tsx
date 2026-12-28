"use client";
// The iPhone side of the scan-to-link handoff (simulated; the real one is the Breezy iOS app).
// 2 Dec: matched to the mobile design, Figma "🙋 User Profile" JiOdqhQQtkkWNJ4sOmjnB7, page
// "Mobile → Web journeys" (1925:102), and it now plays each journey from its start, so the
// team sees the whole thing on one screen (Jimsy, #ws-web 1 Dec: "I want to see the full journey"):
//   trigger screen → nudge sheet (Handoff/Nudge sheet 1925:104) → "How to log in on desktop"
//   (Handoff/How-to sheet 1925:124) → Scan QR code (05, 1927:194) → "Log in on your computer?"
//   (06, 1927:235) → Connected (07, 1928:1474).
// Journeys (lib/handoff/journeys.ts): checklist (J1: the checklist's 5th task opens the how-to
// sheet directly), reports (J2), comps (J3), map (J4), settings (J5: Profile → Breezy on desktop →
// Link a computer, with the email fallback), and underbuilt (Jimsy's proposal).
// /link?token=…&from=<journey>&demo=1 is the "Simulate phone" panel on /login. A real iPhone
// opening the QR (same Wi-Fi as `next dev`) lands on the scanner's confirm sheet. /link?mode=code
// shows a 6-digit code to type on the computer. All calls go through lib/auth/handoff.ts; the
// approval carries the journey, so the computer opens where the phone left off.
import React, { useEffect, useMemo, useState } from "react";
import { handoff } from "@/lib/auth/handoff";
import { useApp } from "@/components/AppState";
import { JourneyId, isJourney, nudgeCopy, phoneSession } from "@/lib/handoff/journeys";
import { shortPrice } from "@/lib/fake";
import { compStatus } from "@/lib/comps";
import { STATUS_STYLE } from "@/lib/status";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)", PAPER = "rgb(253,252,252)";
// Sampled from the Figma screens.
const ROSE = "rgb(227,210,205)", SAND = "rgb(244,238,234)", CARD = "rgb(242,239,237)", SOFT = "rgb(232,230,229)", CHIP = "rgb(219,216,215)";
type Step = "start" | "list" | "nudge" | "later" | "howto" | "desktop" | "email" | "sent" | "camera" | "confirm" | "faceid" | "done" | "declined" | "expired";
type PS = ReturnType<typeof phoneSession>;

export default function LinkPage() {
  const { user } = useApp();
  const first = user.name.split(" ")[0];
  const me = `${first}'s iPhone`;
  const [q, setQ] = useState<{ token: string; code: boolean; demo: boolean; from: JourneyId | null } | null>(null);
  const [step, setStep] = useState<Step>("start");
  const [device, setDevice] = useState("Chrome on macOS");
  const [code, setCode] = useState("");
  const ps = useMemo(() => phoneSession(), []);

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const f = p.get("from");
    const v = { token: p.get("token") || "", code: p.get("mode") === "code", demo: p.get("demo") === "1", from: isJourney(f) ? f : null };
    setQ(v);
    if (v.code) { handoff.issueCode(me).then(setCode); return; }
    // The demo plays the journey from its trigger (the nudge comes up over the screen); a real
    // phone has just scanned the code.
    setStep(v.demo && v.from ? (v.from === "checklist" || v.from === "settings" ? "start" : "nudge") : "camera");
    let tk = v.token;
    try { if (v.demo && window.parent !== window) tk = (window.parent as any).__bzQrToken || tk; } catch {}
    if (tk) handoff.lookup(tk).then(r => {
      if (r?.device) setDevice(r.device);
      // Only the server knows a token expired; in the demo panel (no shared server) it's unknown, which is fine.
      if (r && (r.status === "expired" || r.status === "consumed")) setStep("expired");
    });
  }, [me]);

  // The scanner finds the code on the computer's screen, then asks.
  useEffect(() => {
    if (step !== "camera") return;
    const t = setTimeout(() => setStep("confirm"), q?.demo ? 1700 : 500);
    return () => clearTimeout(t);
  }, [step, q?.demo]);

  const from = q?.from ?? null;
  const logIn = () => {
    setStep("faceid");
    const token = current();
    setTimeout(async () => { await handoff.approve(token, me, from || undefined); setStep("done"); }, 900);
  };
  const notMe = async () => { await handoff.decline(current(), me); setStep("declined"); };
  // The code being answered. In the "Simulate phone" panel it's the login page's current one (it
  // renews every minute and the phone plays a whole journey, so it isn't in this page's URL).
  function current(): string {
    try { if (q?.demo && window.parent !== window) return (window.parent as any).__bzQrToken || q.token; } catch {}
    return q?.token || "";
  }

  if (!q) return <Shell />;
  if (q.code) return (
    <Shell bg={PAPER}>
      <StatusBar />
      <Center>
        <Glyph name="password" />
        <H>Your login code</H>
        <P>Type it on your computer, on the Breezy login page. It works once, for 5 minutes.</P>
        <span aria-live="polite" style={{ marginTop: 8, font: "300 44px/1 var(--font-sans)", letterSpacing: "6px", color: INK, fontVariantNumeric: "tabular-nums" }}>
          {code ? `${code.slice(0, 3)} ${code.slice(3)}` : "··· ···"}
        </span>
        <button onClick={() => navigator.clipboard?.writeText(code)} className="btn-soft" style={{ marginTop: 8, height: 40, fontSize: 14 }}><i className="ph-bold ph-copy" />Copy</button>
      </Center>
    </Shell>
  );

  const camera = step === "camera" || step === "confirm" || step === "faceid";
  if (camera) return (
    <Shell bg="rgb(15,15,15)">
      <Camera dim={step !== "camera"} found={step !== "camera"} onClose={() => setStep(from === "settings" ? "desktop" : from ? "howto" : "camera")} />
      {step !== "camera" && (
        <Sheet bg={PAPER}>
          {/* Figma "Breezy Product & Marketing Campaigns" 43:14558 (17 Dec). */}
          <h2 style={{ margin: "6px 0 6px", font: "300 24px/30px var(--font-sans)", color: INK, textAlign: "center" }}>Log in on your computer?</h2>
          <p style={{ margin: "0 0 14px", font: "400 12px/16px var(--font-sans)", color: MUTED, textAlign: "center" }}>Only continue if you&apos;re in front of this computer.</p>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 18, background: SAND }}>
            <span style={{ flex: "none", width: 40, height: 40, borderRadius: 9999, background: CHIP, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-laptop" style={{ fontSize: 20, color: INK }} /></span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ font: "400 16px/20px var(--font-sans)", color: INK }}>{device}</span>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>Los Angeles, CA · Just now</span>
            </span>
          </div>
          <button onClick={logIn} disabled={step === "faceid" || !current()} className="btn-dark" style={{ height: 48, width: "100%", marginTop: 32, fontSize: 15 }}>{step === "faceid" ? <FaceId /> : "Log in"}</button>
          <button onClick={notMe} disabled={step === "faceid"} style={{ marginTop: 8, height: 48, width: "100%", border: "none", borderRadius: 9999, background: SOFT, font: "700 15px/20px var(--font-sans)", color: INK, cursor: "pointer" }}>It&apos;s not me</button>
        </Sheet>
      )}
    </Shell>
  );

  if (step === "done") return <Connected device={device} what={opened(from, ps)} />;
  if (step === "declined" || step === "expired") return (
    <Shell bg={ROSE}>
      <StatusBar />
      <Center>
        <Glyph name={step === "declined" ? "prohibit" : "clock-counter-clockwise"} />
        <H>{step === "declined" ? "Request declined" : "This code has expired"}</H>
        <P>{step === "declined" ? "Nobody was logged in. If you didn't try to log in, you can ignore this; your account is safe." : "Codes renew every minute. Scan the new one on your computer."}</P>
        {step === "expired" && <button onClick={() => setStep("camera")} className="btn-dark" style={{ height: 48, width: "100%", marginTop: 8 }}>Scan again</button>}
      </Center>
    </Shell>
  );

  // J5: Profile → Breezy on desktop (02), with the email fallback (E1 / E2).
  if (from === "settings" && (step === "desktop" || step === "email" || step === "sent")) return (
    <Shell bg={ROSE}>
      <DesktopScreen onBack={() => setStep("start")} onLink={() => setStep("camera")} onEmail={() => setStep("email")} />
      {(step === "email" || step === "sent") && <Scrim onClick={() => setStep("desktop")} />}
      {step === "email" && <EmailSheet first={first} onSend={() => setStep("sent")} onCancel={() => setStep("desktop")} />}
      {step === "sent" && <SentSheet first={first} onDone={() => setStep("desktop")} />}
    </Shell>
  );

  // The trigger: what the agent was doing on the phone, then the nudge / how-to sheets over it.
  const nudge = from ? nudgeCopy(from, ps) : null;
  const sheet = step === "nudge" && nudge ? "nudge" : step === "howto" ? "howto" : null;
  return (
    <Shell bg={PAPER}>
      {from === "checklist" ? (
        step === "start"
          ? <ImageScreen src="/handoff/phone-home.png" h={874} spot={{ top: 221, h: 80, label: "Start" }} onSpot={() => setStep("list")} />
          : <ImageScreen src="/handoff/phone-checklist.png" h={984} spot={step === "list" ? { top: 748, h: 86, label: "Open Breezy on your computer" } : undefined} onSpot={() => setStep("howto")} />
      ) : from === "map" ? <ImageScreen src="/handoff/phone-map.png" h={874} />
        : from === "settings" ? <ImageScreen src="/handoff/phone-settings.png" h={1270} spot={{ top: 745, h: 48, label: "Breezy on desktop" }} onSpot={() => setStep("desktop")} />
        : from === "comps" ? <PhoneComps ps={ps} />
        : <PhoneProperty ps={ps} ub={from === "underbuilt"} />}
      {sheet && <Scrim onClick={() => setStep(step === "howto" && from === "checklist" ? "list" : "later")} />}
      {sheet === "nudge" && nudge && (
        <Sheet bg={PAPER}>
          {/* Figma 43:14504 "A9 · Web handover nudge" (17 Dec). */}
          <img src="/handoff/monitor.png" alt="" width={102} height={92} style={{ alignSelf: "center", width: 102, height: 92, marginTop: 6 }} />
          <h2 style={{ margin: "14px 0 8px", font: "300 24px/30px var(--font-sans)", color: INK, textAlign: "center" }}>{nudge.title}</h2>
          <p style={{ margin: "0 12px 24px", font: "400 15px/22px var(--font-sans)", color: "rgb(77,71,69)", textAlign: "center", textWrap: "pretty" } as React.CSSProperties}>{nudge.body}</p>
          <button onClick={() => setStep("howto")} className="btn-dark" style={{ height: 44, width: "100%", fontSize: 15 }}>Show me how</button>
          <button onClick={() => setStep("later")} style={{ marginTop: 8, height: 40, width: "100%", border: "none", borderRadius: 9999, background: SOFT, font: "700 14px/20px var(--font-sans)", color: INK, cursor: "pointer" }}>Remind me later</button>
        </Sheet>
      )}
      {sheet === "howto" && (
        <Sheet bg={PAPER}>
          {/* Figma 43:14515 (17 Dec). */}
          <h2 style={{ margin: "10px 0 16px", font: "300 24px/30px var(--font-sans)", color: INK, textAlign: "center" }}>How to log in on desktop</h2>
          <ol style={{ listStyle: "none", margin: "0 0 26px", padding: 16, borderRadius: 18, background: SAND, display: "flex", flexDirection: "column", gap: 8, font: "400 15px/21px var(--font-sans)", color: "rgb(54,48,46)" }}>
            <li style={{ display: "flex", gap: 8 }}><span style={{ flex: "none", width: 18 }}>1.</span><span>On your computer, go to <b style={{ color: INK }}>breezy.com/login</b></span></li>
            <li style={{ display: "flex", gap: 8 }}><span style={{ flex: "none", width: 18 }}>2.</span><span>Scan the QR code there with your camera or tap <b style={{ color: INK }}>Scan code</b> below</span></li>
          </ol>
          <button onClick={() => setStep("camera")} className="btn-dark" style={{ height: 44, width: "100%", fontSize: 15 }}><i className="ph-bold ph-qr-code" />Scan code</button>
        </Sheet>
      )}
      {/* "Not now" in the demo: the nudge can be brought back. */}
      {step === "later" && nudge && (
        <button onClick={() => setStep("nudge")} style={{ position: "absolute", left: "50%", bottom: 28, transform: "translateX(-50%)", zIndex: 5, height: 36, padding: "0 14px", border: "none", borderRadius: 9999, background: INK, color: PAPER, font: "700 13px/16px var(--font-sans)", boxShadow: "0 6px 18px rgba(0,0,0,.25)", cursor: "pointer", whiteSpace: "nowrap" }}>
          <i className="ph-bold ph-arrow-counter-clockwise" style={{ marginRight: 6 }} />Demo: show the nudge again
        </button>
      )}
    </Shell>
  );
}

/** What the computer opened, for the Connected toast. */
function opened(from: JourneyId | null, ps: PS): string {
  switch (from) {
    case "comps": return `Your ${ps.nComps} comps are open`;
    case "reports": return "Your report is open";
    case "map": return "Silver Lake is open with your filters";
    case "underbuilt": return "Your Max build is open";
    case "checklist": return "Your checklist is open";
    default: return "Breezy is open";
  }
}

// ---------------------------------------------------------------- frame pieces
function Shell({ bg = PAPER, children }: { bg?: string; children?: React.ReactNode }) {
  return (
    <main style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgb(245,243,243)", display: "flex", justifyContent: "center" }}>
      <style>{`@keyframes bzSheetUp{from{transform:translateY(100%)}to{transform:none}}@keyframes bzSpot{0%{box-shadow:0 0 0 0 rgba(147,89,75,.55)}100%{box-shadow:0 0 0 12px rgba(147,89,75,0)}}@keyframes bzFound{0%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:none}}`}</style>
      <div style={{ position: "relative", width: "100%", maxWidth: 402, height: "100%", overflow: "hidden", display: "flex", flexDirection: "column", background: bg }}>{children}</div>
    </main>
  );
}
function StatusBar({ dark }: { dark?: boolean }) {
  const c = dark ? PAPER : INK;
  return (
    <div aria-hidden style={{ flex: "none", height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px 0 40px", font: "600 16px/1 var(--font-sans)", color: c }}>
      <span>9:41</span>
      <span style={{ display: "flex", gap: 5, fontSize: 15 }}><i className="ph-fill ph-cell-signal-full" /><i className="ph-fill ph-wifi-high" /><i className="ph-fill ph-battery-full" /></span>
    </div>
  );
}
const Center = ({ children }: { children: React.ReactNode }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: "0 28px 40px", textAlign: "center", animation: "stepIn .3s cubic-bezier(.2,.8,.2,1) both" }}>{children}</div>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 style={{ margin: "8px 0 0", font: "300 26px/1.15 var(--font-sans)", letterSpacing: "-.4px", color: INK, textWrap: "balance" } as React.CSSProperties}>{children}</h1>;
const P = ({ children }: { children: React.ReactNode }) => <p style={{ margin: 0, font: "400 14px/20px var(--font-sans)", color: MUTED, textWrap: "pretty" } as React.CSSProperties}>{children}</p>;
const Glyph = ({ name }: { name: string }) => (
  <span style={{ width: 72, height: 72, borderRadius: 9999, background: "rgba(18,18,18,.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <i className={`ph-bold ph-${name}`} style={{ fontSize: 32, color: INK }} />
  </span>
);
const Scrim = ({ onClick }: { onClick: () => void }) => <div onClick={onClick} style={{ position: "absolute", inset: 0, zIndex: 3, background: "rgba(18,15,14,.32)", animation: "fadeIn .25s ease both" }} />;
/** A bottom sheet with its grabber and the home indicator. */
function Sheet({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div role="dialog" style={{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 4, padding: "10px 20px 30px", borderRadius: "28px 28px 0 0", background: bg, boxShadow: "0 -8px 30px rgba(0,0,0,.12)", display: "flex", flexDirection: "column", animation: "bzSheetUp .38s cubic-bezier(.2,.8,.2,1) both" }}>
      <span style={{ alignSelf: "center", width: 36, height: 5, borderRadius: 9999, background: "rgba(18,18,18,.16)", marginBottom: 10 }} />
      {children}
      <span style={{ position: "absolute", left: "50%", bottom: 8, width: 134, height: 5, borderRadius: 9999, background: INK, opacity: .85, transform: "translateX(-50%)" }} />
    </div>
  );
}
/** The nudge's computer (the sheet's illustration, drawn). */
const Monitor = () => (
  <span aria-hidden style={{ alignSelf: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <span style={{ width: 96, height: 60, borderRadius: 8, background: "rgb(236,228,222)", padding: 5, boxSizing: "border-box", boxShadow: "0 2px 6px rgba(63,40,32,.08)" }}>
      <span style={{ display: "block", width: "100%", height: "100%", borderRadius: 4, background: "rgb(140,134,130)" }} />
    </span>
    <span style={{ width: 16, height: 9, background: "rgb(226,216,210)" }} />
    <span style={{ width: 40, height: 4, borderRadius: 3, background: "rgb(226,216,210)" }} />
  </span>
);

/** A Figma screen as an image, with the spot to tap (pulsing). Coordinates in Figma px (402 wide). */
function ImageScreen({ src, h, spot, onSpot }: { src: string; h: number; spot?: { top: number; h: number; label: string }; onSpot?: () => void }) {
  return (
    <div className="no-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
      <div style={{ position: "relative" }}>
        <img src={src} alt="" style={{ display: "block", width: "100%" }} />
        {spot && <button onClick={onSpot} aria-label={spot.label} title={`Tap: ${spot.label}`}
          style={{ position: "absolute", left: "4%", right: "4%", top: `${(spot.top / h) * 100}%`, height: `${(spot.h / h) * 100}%`, border: "2px solid rgba(147,89,75,.85)", borderRadius: 16, background: "transparent", cursor: "pointer", animation: "bzSpot 1.4s ease-out infinite" }} />}
      </div>
    </div>
  );
}

/** J3: the comps review on the phone (Figma "The Comps"), on the demo's real property and comps. */
function PhoneComps({ ps }: { ps: PS }) {
  const l = ps.comps, c = ps.firstComp;
  if (!l) return null;
  const seen = Math.max(1, Math.round(ps.nComps / 3));
  return (
    <>
      <StatusBar />
      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        <PropHeader l={l} />
        <span style={{ marginTop: 6, font: "300 24px/30px var(--font-sans)", color: INK }}>{ps.nComps} Comps to review</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, font: "400 13px/16px var(--font-sans)", color: INK }}>
          <Dot c="rgb(166,108,92)" />{ps.nSold} Sold<span style={{ width: 6 }} /><Dot c="rgb(70,155,112)" />{ps.nActive} Active<span style={{ width: 6 }} /><Dot c={STATUS_STYLE.Pending.c} />{ps.nPending} Pending
        </span>
        <span style={{ height: 8, borderRadius: 9999, background: "rgb(222,217,215)", overflow: "hidden" }}><span style={{ display: "block", width: `${(seen / Math.max(1, ps.nComps)) * 100}%`, height: "100%", background: "rgb(166,108,92)" }} /></span>
      </div>
      {c && (
        <div style={{ padding: "16px 8px 0", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ position: "relative", height: 300, borderRadius: 28, background: `url(${c.photo}) center/cover, rgb(200,170,150)` }}>
            <span style={{ position: "absolute", right: 12, bottom: 12, height: 24, padding: "0 9px", borderRadius: 9999, background: "rgba(18,18,18,.6)", color: PAPER, font: "400 12px/24px var(--font-sans)" }}>{seen}/{ps.nComps}</span>
          </div>
          <span style={{ padding: "0 8px", display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{c.mi.toFixed(1)} mi away · {compStatus(c)} {shortPrice(c.price)}</span>
            <span style={{ font: "300 24px/30px var(--font-sans)", color: INK }}>{c.addr}</span>
          </span>
        </div>
      )}
    </>
  );
}
/** J2 (and the Underbuilt proposal): the property on the phone (Figma "The Comps", the report). */
function PhoneProperty({ ps, ub }: { ps: PS; ub?: boolean }) {
  const l = ub ? ps.ub : ps.comps;
  if (!l) return null;
  const spec = (v: string, k: string) => <span style={{ display: "flex", flexDirection: "column" }}><span style={{ font: "400 17px/22px var(--font-sans)", color: INK }}>{v}</span><span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>{k}</span></span>;
  return (
    <div style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column", background: "rgb(244,236,233)" }}>
      <StatusBar />
      <div style={{ padding: "0 8px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ padding: "0 8px" }}><PropHeader l={l} /></div>
        <div style={{ height: 290, borderRadius: 28, background: `url(${l.photos[0]}) center/cover, rgb(200,170,150)` }} />
        <span style={{ padding: "0 8px", display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{l.city}</span>
          <span style={{ font: "300 24px/30px var(--font-sans)", color: INK }}>{l.addr}</span>
        </span>
        <span style={{ padding: "0 8px", display: "flex", gap: 22 }}>{spec(String(l.beds), "bed")}{spec(String(l.baths), "bath")}{spec(l.sqft.toLocaleString("en-US"), "ft²")}{spec(Math.round(l.lotAc * 43560).toLocaleString("en-US"), "ft² lot")}</span>
      </div>
      {/* The report's dock */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 16px 34px", background: "linear-gradient(rgba(244,236,233,0),rgb(244,236,233) 30%)", display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ display: "flex", justifyContent: "center", gap: 14, font: "400 15px/20px var(--font-sans)", color: INK }}>
          {ub ? <span><b>{l.ub}%</b> Underbuilt</span> : <><span><b>{ps.nComps}</b> Comps</span><span><b style={{ color: "rgb(49,140,96)" }}>{shortPrice(l.qe.value)}</b> Estimate</span></>}
        </span>
        <span className="btn-dark" style={{ height: 44, width: "100%" }}>{ub ? "See Max build" : "Set Your Estimate"}<i className="ph-bold ph-arrow-right" /></span>
      </div>
    </div>
  );
}
function PropHeader({ l }: { l: { addr: string; beds: number; baths: number; sqft: number } }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, height: 56, padding: "0 8px", borderRadius: 9999, background: "rgba(253,252,252,.92)", boxShadow: "0 2px 10px rgba(63,40,32,.08)" }}>
      <span style={{ flex: "none", width: 40, height: 40, borderRadius: 9999, background: CARD, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-arrow-left" style={{ fontSize: 18 }} /></span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <b style={{ maxWidth: "100%", font: "700 14px/18px var(--font-sans)", color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.addr}</b>
        <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>{l.beds} bd · {l.baths} ba · {l.sqft.toLocaleString("en-US")} ft²</span>
      </span>
      <span style={{ flex: "none", height: 36, padding: "0 14px", borderRadius: 9999, background: "rgb(72,68,66)", color: PAPER, display: "flex", alignItems: "center", font: "700 14px/1 var(--font-sans)" }}>Save</span>
    </div>
  );
}
const Dot = ({ c }: { c: string }) => <span style={{ flex: "none", display: "inline-block", width: 10, height: 10, borderRadius: 9999, background: c }} />;

/** Scan QR code (05): the in-app scanner. In the demo, the code is "found" after a beat. */
function Camera({ dim, found, onClose }: { dim: boolean; found: boolean; onClose: () => void }) {
  const corner = (s: React.CSSProperties) => <span style={{ position: "absolute", width: 52, height: 52, borderColor: "rgba(253,252,252,.92)", borderStyle: "solid", borderWidth: 0, ...s }} />;
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", opacity: dim ? .45 : 1, transition: "opacity .3s" }}>
      <StatusBar dark />
      <button onClick={onClose} aria-label="Close" style={{ alignSelf: "flex-start", margin: "6px 0 0 16px", width: 40, height: 40, border: "none", borderRadius: 9999, background: "rgba(253,252,252,.12)", color: PAPER, cursor: "pointer" }}><i className="ph-bold ph-x" /></button>
      {/* Figma 43:14527 "Scan QR code" (17 Dec). */}
      <h2 style={{ margin: "20px 0 10px", font: "300 28px/34px var(--font-sans)", color: PAPER, textAlign: "center" }}>Scan QR code</h2>
      <span style={{ textAlign: "center", font: "400 15px/22px var(--font-sans)", color: "rgba(253,252,252,.82)" }}>
        Go to <span style={{ margin: "0 4px", padding: "2px 8px", borderRadius: 7, background: "rgba(253,252,252,.14)", color: PAPER }}>breezy.com/login</span> on your computer
      </span>
      <div style={{ position: "relative", alignSelf: "center", width: 260, height: 260, marginTop: 64 }}>
        {corner({ left: 0, top: 0, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 22 })}
        {corner({ right: 0, top: 0, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 22 })}
        {corner({ left: 0, bottom: 0, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 22 })}
        {corner({ right: 0, bottom: 0, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 22 })}
        <span style={{ position: "absolute", inset: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", opacity: found ? 1 : 0, transition: "opacity .3s" }}>
          {/* Figma keeps the viewfinder empty. */}
        </span>
      </div>
      <span style={{ marginTop: "auto", marginBottom: 44, textAlign: "center", font: "700 14px/20px var(--font-sans)", color: PAPER }}>Email me a link instead</span>
    </div>
  );
}

/** J5, 02 · Breezy on desktop (Profile → Breezy on desktop). */
function DesktopScreen({ onBack, onLink, onEmail }: { onBack: () => void; onLink: () => void; onEmail: () => void }) {
  return (
    <>
      <StatusBar />
      <Nav title="Breezy on desktop" onBack={onBack} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "18px 24px 0" }}>
        <LaptopTile />
        <p style={{ margin: 0, font: "400 13px/18px var(--font-sans)", color: MUTED, textAlign: "center" }}>Open Breezy on your computer by scanning a code. No password needed.</p>
        <button onClick={onLink} className="btn-dark" style={{ height: 44, width: "100%" }}>Link a computer</button>
        <button onClick={onEmail} style={{ height: 32, border: "none", background: "none", font: "700 14px/20px var(--font-sans)", color: INK, cursor: "pointer" }}>Email me a link instead</button>
        <span style={{ alignSelf: "stretch", marginTop: 14, font: "700 11px/14px var(--font-sans)", letterSpacing: ".6px", color: MUTED }}>YOUR COMPUTERS</span>
        <span style={{ alignSelf: "stretch", padding: "14px 16px", borderRadius: 14, background: CARD, font: "400 14px/20px var(--font-sans)", color: MUTED }}>None linked yet</span>
      </div>
    </>
  );
}
/** 07 · Connected: the toast, and the computer in Your computers. */
function Connected({ device, what }: { device: string; what: string }) {
  return (
    <Shell bg={ROSE}>
      <StatusBar />
      <div role="status" style={{ position: "absolute", left: 16, right: 16, top: 56, zIndex: 3, display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 14, background: "rgb(237,252,243)", boxShadow: "0 6px 18px rgba(30,80,50,.12)", animation: "riseIn .4s cubic-bezier(.2,.8,.2,1) both" }}>
        <i className="ph-bold ph-check-circle" style={{ fontSize: 20, color: "rgb(49,140,96)" }} />
        <span style={{ display: "flex", flexDirection: "column" }}>
          <b style={{ font: "700 13px/17px var(--font-sans)", color: INK }}>You&apos;re logged in on your computer</b>
          <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>{what} on {device}</span>
        </span>
      </div>
      <Nav title="Breezy on desktop" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "40px 24px 0" }}>
        <LaptopTile />
        <p style={{ margin: 0, font: "400 13px/18px var(--font-sans)", color: MUTED, textAlign: "center" }}>Link another computer by scanning a code. No password needed.</p>
        <span className="btn-dark" style={{ height: 44, width: "100%" }}>Link another computer</span>
        <span style={{ height: 32, display: "flex", alignItems: "center", font: "700 14px/20px var(--font-sans)", color: INK }}>Email me a link instead</span>
        <span style={{ alignSelf: "stretch", marginTop: 14, font: "700 11px/14px var(--font-sans)", letterSpacing: ".6px", color: MUTED }}>YOUR COMPUTERS</span>
        <span style={{ alignSelf: "stretch", display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px", borderRadius: 14, background: CARD }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 36, height: 36, borderRadius: 9999, background: CHIP, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-laptop" style={{ fontSize: 18 }} /></span>
            <span style={{ display: "flex", flexDirection: "column" }}><span style={{ font: "400 14px/18px var(--font-sans)", color: INK }}>{device}</span><span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>Los Angeles, CA · Active now</span></span>
          </span>
          <span style={{ font: "400 13px/18px var(--font-sans)", color: "rgb(178,60,60)" }}>Log out of all computers</span>
        </span>
      </div>
    </Shell>
  );
}
function Nav({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <div style={{ flex: "none", height: 48, display: "flex", alignItems: "center", padding: "0 16px", position: "relative" }}>
      <button onClick={onBack} aria-label="Back" style={{ position: "relative", zIndex: 1, width: 36, height: 36, border: "none", borderRadius: 9999, background: "rgba(253,252,252,.6)", cursor: onBack ? "pointer" : "default" }}><i className="ph-bold ph-arrow-left" /></button>
      <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", pointerEvents: "none", font: "700 15px/20px var(--font-sans)", color: INK }}>{title}</span>
    </div>
  );
}
const LaptopTile = () => (
  <span style={{ width: 96, height: 76, borderRadius: 16, background: CARD, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-laptop" style={{ fontSize: 40, color: INK }} /></span>
);
function EmailSheet({ first, onSend, onCancel }: { first: string; onSend: () => void; onCancel: () => void }) {
  return (
    <Sheet bg={ROSE}>
      <span style={{ alignSelf: "center", width: 40, height: 40, borderRadius: 9999, background: PAPER, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-envelope-simple" style={{ fontSize: 20 }} /></span>
      <h2 style={{ margin: "10px 0 6px", font: "300 20px/26px var(--font-sans)", color: INK, textAlign: "center" }}>Email me a login link</h2>
      <p style={{ margin: "0 0 14px", font: "400 13px/18px var(--font-sans)", color: MUTED, textAlign: "center" }}>We&apos;ll send a one-time link. Open it on your computer to log in, no password needed.</p>
      <span style={{ height: 44, padding: "0 16px", borderRadius: 9999, background: PAPER, display: "flex", alignItems: "center", font: "400 14px/20px var(--font-sans)", color: INK }}>{first.toLowerCase()}@breezyrealty.com</span>
      <span style={{ margin: "8px 0 14px", textAlign: "center", font: "400 11px/14px var(--font-sans)", color: MUTED }}>Wrong email? Change it in Account Settings.</span>
      <button onClick={onSend} className="btn-dark" style={{ height: 44, width: "100%" }}>Send link</button>
      <button onClick={onCancel} style={{ height: 44, border: "none", background: "none", font: "700 14px/20px var(--font-sans)", color: INK, cursor: "pointer" }}>Cancel</button>
    </Sheet>
  );
}
function SentSheet({ first, onDone }: { first: string; onDone: () => void }) {
  return (
    <Sheet bg={ROSE}>
      <span style={{ alignSelf: "center", width: 40, height: 40, borderRadius: 9999, background: PAPER, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-check-circle" style={{ fontSize: 20 }} /></span>
      <h2 style={{ margin: "10px 0 6px", font: "300 20px/26px var(--font-sans)", color: INK, textAlign: "center" }}>Check your inbox</h2>
      <p style={{ margin: "0 0 8px", font: "400 13px/18px var(--font-sans)", color: MUTED, textAlign: "center" }}>We sent a link to {first.toLowerCase()}@breezyrealty.com. Open it on your computer to keep going. It works for 15 minutes.</p>
      <p style={{ margin: "0 0 14px", font: "400 11px/14px var(--font-sans)", color: MUTED, textAlign: "center" }}>Signed up with Hide My Email? Look in the inbox Apple forwards to.</p>
      <button onClick={onDone} className="btn-dark" style={{ height: 44, width: "100%" }}>Done</button>
      <span style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "center", font: "700 14px/20px var(--font-sans)", color: INK }}>Resend link</span>
    </Sheet>
  );
}

/** Fake Face ID: the glyph traces, then ticks. */
function FaceId() {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <style>{`@keyframes fidTrace{0%{stroke-dashoffset:120}70%{stroke-dashoffset:0}100%{stroke-dashoffset:0}}@keyframes fidTick{0%,65%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:none}}`}</style>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" strokeDasharray="120" style={{ animation: "fidTrace .8s ease both" }} />
        <path d="M8.5 13.5c1.8 1.6 5.2 1.6 7 0M9 9v1M15 9v1M12 9v3h-1" style={{ animation: "fidTick .8s ease both", transformOrigin: "12px 12px" }} />
      </svg>
      Face ID
    </span>
  );
}
