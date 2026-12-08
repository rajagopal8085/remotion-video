import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption, Overlay } from "./data";
import { anton, loadLocalFonts, malayalam, montserrat } from "./fonts";

loadLocalFonts();

export const RED = "#E21B2D";
export const BLUE = "#1F4FB8";
export const YELLOW = "#FFD23F";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** in/out envelope in frames for an element living [0, dur) of its Sequence */
const useEnvelope = (dur: number, inF = 10, outF = 8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 180, mass: 0.7 }, durationInFrames: inF + 8 });
  const exit = interpolate(frame, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { frame, fps, enter, exit };
};

// ---------- Persistent top badge (mirrors the promo's "LIVE" bar) ----------
export const TopBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.35;
  const slide = interpolate(frame, [0, 14], [-420, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: 92, left: 56, display: "flex", transform: `translateX(${slide}px)`, fontFamily: montserrat }}>
      <div style={{ background: RED, color: "white", fontWeight: 800, fontSize: 30, padding: "10px 20px", borderRadius: "8px 0 0 8px", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: "white", opacity: blink }} />
        GCON 2026
      </div>
      <div style={{ background: "rgba(10,14,30,0.85)", color: "white", fontWeight: 600, fontSize: 30, padding: "10px 22px", borderRadius: "0 8px 8px 0", letterSpacing: 2 }}>
        STUDENT SUCCESS STORY
      </div>
    </div>
  );
};

// ---------- Captions ----------
export const CaptionView: React.FC<{ cap: Caption; dur: number }> = ({ cap, dur }) => {
  const { enter, exit } = useEnvelope(dur, 6, 4);
  const isLatin = /^[\x00-\x7F]+$/.test(cap.ml);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 250, display: "flex", flexDirection: "column", alignItems: "center", opacity: exit, transform: `translateY(${(1 - enter) * 30}px) scale(${0.9 + 0.1 * enter})` }}>
      <div
        style={{
          fontFamily: isLatin ? anton : malayalam,
          fontWeight: 800,
          fontSize: isLatin ? 84 : 54,
          lineHeight: 1.35,
          color: isLatin ? YELLOW : "white",
          textAlign: "center",
          background: "rgba(8,10,22,0.78)",
          padding: "14px 30px 18px",
          borderRadius: 18,
          borderBottom: `6px solid ${RED}`,
          boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
          letterSpacing: isLatin ? 2 : 0,
        }}
      >
        {cap.ml}
      </div>
      {cap.en ? (
        <div style={{ marginTop: 14, fontFamily: montserrat, fontWeight: 800, fontSize: 34, color: YELLOW, textAlign: "center", textShadow: "0 3px 10px rgba(0,0,0,0.9), 0 0 2px black", textTransform: "uppercase", letterSpacing: 1 }}>
          {cap.en}
        </div>
      ) : null}
    </div>
  );
};

// ---------- Overlays ----------
const Headline: React.FC<{ o: Extract<Overlay, { kind: "headline" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, enter, exit } = useEnvelope(dur);
  const k = spring({ frame: frame - 5, fps, config: { damping: 15, stiffness: 160 } });
  const wipe = interpolate(frame, [0, 12], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: exit }}>
      {o.kicker ? (
        <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 40, color: "white", letterSpacing: 8, background: "rgba(8,10,22,0.8)", padding: "8px 26px", borderRadius: 8, transform: `translateY(${(1 - k) * -40}px)`, opacity: k }}>
          {o.kicker}
        </div>
      ) : null}
      <div style={{ marginTop: 16, clipPath: `inset(0 ${100 - wipe}% 0 0)`, transform: `scale(${0.85 + 0.15 * enter})` }}>
        <div style={{ fontFamily: anton, fontSize: 118, color: "white", background: o.accent ?? RED, padding: "6px 36px 10px", borderRadius: 14, letterSpacing: 3, boxShadow: "0 16px 50px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
          {o.text}
        </div>
      </div>
    </div>
  );
};

const Chips: React.FC<{ o: Extract<Overlay, { kind: "chips" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, exit } = useEnvelope(dur);
  const stagger = Math.round((o.stagger ?? 0.6) * fps);
  const t = spring({ frame, fps, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", top: 220, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20, opacity: exit }}>
      {o.title ? (
        <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: YELLOW, borderLeft: `8px solid ${RED}`, paddingLeft: 18, opacity: t, transform: `translateX(${(1 - t) * -60}px)`, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>
          {o.title}
        </div>
      ) : null}
      {o.items.map((item, i) => {
        const s = spring({ frame: frame - 6 - i * stagger, fps, config: { damping: 12, stiffness: 170, mass: 0.6 } });
        return (
          <div key={item} style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 52, color: "#0A0E1E", background: "white", padding: "14px 34px", borderRadius: 60, boxShadow: `0 10px 30px rgba(0,0,0,0.45), inset -10px 0 0 ${i % 2 ? BLUE : RED}`, transform: `translateX(${(1 - s) * -700}px) rotate(${(1 - s) * -6}deg)`, opacity: s > 0.01 ? 1 : 0 }}>
            {item}
          </div>
        );
      })}
    </div>
  );
};

const LowerThird: React.FC<{ o: Extract<Overlay, { kind: "lowerThird" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, exit } = useEnvelope(dur);
  const bar = spring({ frame, fps, config: { damping: 18 } });
  const txt = spring({ frame: frame - 6, fps, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", top: 260, left: 70, opacity: exit }}>
      <div style={{ width: 14 + bar * 520, height: 10, background: RED, borderRadius: 5 }} />
      <div style={{ fontFamily: anton, fontSize: 110, color: "white", letterSpacing: 2, marginTop: 12, opacity: txt, transform: `translateY(${(1 - txt) * 40}px)`, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>
        {o.name.toUpperCase()}
      </div>
      <div style={{ display: "inline-block", fontFamily: montserrat, fontWeight: 800, fontSize: 36, color: "white", background: BLUE, padding: "8px 20px", borderRadius: 8, opacity: txt, transform: `translateY(${(1 - txt) * 30}px)` }}>
        {o.role}
      </div>
    </div>
  );
};

const Info: React.FC<{ o: Extract<Overlay, { kind: "info" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, exit } = useEnvelope(dur);
  const card = spring({ frame, fps, config: { damping: 15 } });
  return (
    <div style={{ position: "absolute", top: 220, left: 90, right: 90, opacity: exit, transform: `scale(${0.8 + 0.2 * card})`, transformOrigin: "50% 0%" }}>
      <div style={{ background: "rgba(8,10,22,0.86)", border: `3px solid ${RED}`, borderRadius: 26, padding: "30px 40px", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
        <div style={{ fontFamily: anton, fontSize: 70, color: "white", letterSpacing: 3, marginBottom: 14 }}>
          <span style={{ color: RED }}>G</span>CON 2026 CONVOCATION
        </div>
        {o.rows.map((r, i) => {
          const s = spring({ frame: frame - 8 - i * 7, fps, config: { damping: 14 } });
          return (
            <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: montserrat, fontWeight: 800, fontSize: 44, color: "white", padding: "10px 0", opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
              <span style={{ fontSize: 46 }}>{r.icon}</span>
              {r.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const BigWord: React.FC<{ o: Extract<Overlay, { kind: "bigWord" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, exit } = useEnvelope(dur);
  const s = spring({ frame, fps, config: { damping: 9, stiffness: 200, mass: 0.6 } });
  const sub = spring({ frame: frame - 8, fps, config: { damping: 16 } });
  const shake = frame < 8 ? Math.sin(frame * 3) * (8 - frame) : 0;
  return (
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: exit }}>
      <div style={{ fontFamily: anton, fontSize: 150, color: "white", letterSpacing: 4, transform: `scale(${0.4 + 0.6 * s}) translateX(${shake}px)`, textShadow: `0 0 40px ${RED}, 0 10px 30px rgba(0,0,0,0.8)`, WebkitTextStroke: `3px ${RED}`, whiteSpace: "nowrap" }}>
        {o.text}
      </div>
      {o.sub ? (
        <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 40, color: YELLOW, letterSpacing: 6, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>
          {o.sub}
        </div>
      ) : null}
    </div>
  );
};

export const OverlayView: React.FC<{ o: Overlay; dur: number }> = ({ o, dur }) => {
  switch (o.kind) {
    case "headline":
      return <Headline o={o} dur={dur} />;
    case "chips":
      return <Chips o={o} dur={dur} />;
    case "lowerThird":
      return <LowerThird o={o} dur={dur} />;
    case "info":
      return <Info o={o} dur={dur} />;
    case "bigWord":
      return <BigWord o={o} dur={dur} />;
  }
};

/** Quick white flash + light streak used on every cut. Lives in a short Sequence. */
export const CutFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2, 8], [0.55, 0.35, 0], clamp);
  const x = interpolate(frame, [0, 8], [-600, 1400], clamp);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: o, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: x, width: 260, background: "linear-gradient(90deg, transparent, rgba(255,80,90,0.55), transparent)", transform: "skewX(-15deg)", opacity: o * 1.6 }} />
    </>
  );
};
