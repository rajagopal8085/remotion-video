import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption, Overlay } from "./data";
import { anton, loadLocalFonts, malayalam, montserrat } from "./fonts";

loadLocalFonts();

export const RED = "#E21B2D";
export const BLUE = "#1F4FB8";
export const YELLOW = "#FFD23F";
export const GREEN = "#22C55E";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Frosted-glass panel used by every graphic
export const glass = (strength = 1): React.CSSProperties => ({
  background: `linear-gradient(135deg, rgba(255,255,255,${0.2 * strength}), rgba(255,255,255,${0.06 * strength}))`,
  backdropFilter: "blur(16px) saturate(1.5)",
  WebkitBackdropFilter: "blur(16px) saturate(1.5)",
  border: "2px solid rgba(255,255,255,0.38)",
  boxShadow: "0 18px 50px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.5)",
});

const textShadow = "0 4px 18px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.6)";

/** enter spring + exit fade for an element living [0, dur) of its Sequence */
const useEnvelope = (dur: number, outF = 8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const exit = interpolate(frame, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const exitY = interpolate(frame, [dur - outF, dur], [0, -30], clamp);
  return { frame, fps, enter, exit, exitY };
};

const Top: React.FC<{ children: React.ReactNode; exit: number; exitY: number; top?: number; align?: "center" | "flex-start" }> = ({ children, exit, exitY, top = 200, align = "center" }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: align, opacity: exit, transform: `translateY(${exitY}px)` }}>{children}</div>
);

// ---------- Persistent top badge ----------
export const TopBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const slide = interpolate(frame, [0, 16], [-500, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(frame / 10));
  return (
    <div style={{ position: "absolute", top: 70, left: 50, display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 16px", borderRadius: 40, transform: `translateX(${slide}px)`, fontFamily: montserrat, ...glass(0.9) }}>
      <span style={{ width: 16, height: 16, borderRadius: 8, background: RED, boxShadow: `0 0 ${10 + pulse * 10}px ${RED}`, opacity: pulse }} />
      <span style={{ color: "white", fontWeight: 800, fontSize: 28, letterSpacing: 2, textShadow }}>
        STUDENT SUCCESS STORY <span style={{ color: YELLOW }}>• GCON 2026</span>
      </span>
    </div>
  );
};

// ---------- Captions (always at the bottom) ----------
const highlight = (text: string, hl: string[] = []) => {
  if (!hl.length) return [text];
  const esc = hl.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.split(new RegExp(`(${esc.join("|")})`, "g")).filter(Boolean);
};

export const CaptionView: React.FC<{ cap: Caption; dur: number }> = ({ cap, dur }) => {
  const { frame, fps, exit } = useEnvelope(dur, 4);
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 220, mass: 0.6 } });
  const isLatin = /^[\x00-\x7F]+$/.test(cap.ml);
  const parts = highlight(cap.ml, cap.hl);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 120, display: "flex", flexDirection: "column", alignItems: "center", opacity: exit, transform: `translateY(${(1 - enter) * 40}px) scale(${0.92 + 0.08 * enter})` }}>
      <div
        style={{
          fontFamily: isLatin ? anton : malayalam,
          fontWeight: 800,
          fontSize: isLatin ? 80 : 50,
          lineHeight: 1.4,
          color: isLatin ? YELLOW : "white",
          textAlign: "center",
          padding: "12px 30px 16px",
          borderRadius: 22,
          background: "linear-gradient(135deg, rgba(10,12,28,0.55), rgba(10,12,28,0.35))",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1.5px solid rgba(255,255,255,0.22)",
          letterSpacing: isLatin ? 2 : 0,
          textShadow: "0 2px 8px rgba(0,0,0,0.5)",
        }}
      >
        {parts.map((p, i) =>
          cap.hl?.includes(p) ? (
            <span key={i} style={{ color: YELLOW }}>
              {p}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </div>
      {cap.en ? (
        <div style={{ marginTop: 10, fontFamily: montserrat, fontWeight: 800, fontSize: 30, color: "white", textAlign: "center", textShadow: "0 2px 10px rgba(0,0,0,0.95), 0 0 3px black", textTransform: "uppercase", letterSpacing: 1.5, opacity: interpolate(frame, [4, 12], [0, 0.95], clamp) }}>
          {cap.en}
        </div>
      ) : null}
    </div>
  );
};

// ---------- Overlays (rendered BEHIND the speaker) ----------
const Letters: React.FC<{ text: string; frame: number; fps: number; delay?: number; style: React.CSSProperties }> = ({ text, frame, fps, delay = 0, style }) => (
  <div style={{ display: "flex", whiteSpace: "pre", ...style }}>
    {text.split("").map((ch, i) => {
      const s = spring({ frame: frame - delay - i * 1.2, fps, config: { damping: 12, stiffness: 200, mass: 0.5 } });
      return (
        <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - s) * 70}px) rotate(${(1 - s) * 12}deg)`, opacity: s }}>
          {ch}
        </span>
      );
    })}
  </div>
);

const Headline: React.FC<{ o: Extract<Overlay, { kind: "headline" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  const bar = interpolate(frame, [6, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Top exit={exit} exitY={exitY} top={190}>
      {o.kicker ? (
        <div style={{ ...glass(), borderRadius: 40, padding: "8px 26px", fontFamily: montserrat, fontWeight: 800, fontSize: 34, letterSpacing: 7, color: "white", textShadow, transform: `scale(${0.6 + 0.4 * enter})`, opacity: enter }}>{o.kicker}</div>
      ) : null}
      <Letters text={o.text} frame={frame} fps={fps} delay={4} style={{ marginTop: 10, fontFamily: anton, fontSize: Math.min(124, Math.floor(930 / (o.text.length * 0.47))), color: "white", letterSpacing: 3, textShadow }} />
      <div style={{ height: 10, width: 560 * bar, borderRadius: 5, background: `linear-gradient(90deg, ${o.accent ?? RED}, ${YELLOW})`, boxShadow: `0 0 20px ${o.accent ?? RED}` }} />
    </Top>
  );
};

const Chips: React.FC<{ o: Extract<Overlay, { kind: "chips" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  const stagger = Math.round((o.stagger ?? 0.6) * fps);
  return (
    <Top exit={exit} exitY={exitY} top={190} align="flex-start">
      {o.title ? (
        <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: "white", borderLeft: `8px solid ${RED}`, paddingLeft: 16, marginBottom: 18, textShadow, opacity: enter, transform: `translateX(${(1 - enter) * -60}px)` }}>{o.title}</div>
      ) : null}
      {o.items.map((item, i) => {
        const s = spring({ frame: frame - 5 - i * stagger, fps, config: { damping: 13, stiffness: 160, mass: 0.6 } });
        const tick = spring({ frame: frame - 14 - i * stagger, fps, config: { damping: 10, stiffness: 220 } });
        return (
          <div key={item.text} style={{ ...glass(), display: "flex", alignItems: "center", gap: 20, borderRadius: 60, padding: "12px 34px 12px 14px", marginBottom: 16, transform: `translateX(${(1 - s) * -720}px)`, opacity: s > 0.01 ? 1 : 0 }}>
            <div style={{ width: 66, height: 66, borderRadius: 33, background: item.bad ? RED : GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: montserrat, fontWeight: 800, fontSize: 32, color: "white", transform: `scale(${tick})`, boxShadow: `0 0 18px ${item.bad ? RED : GREEN}` }}>{item.icon}</div>
            <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 48, color: "white", textShadow }}>{item.text}</div>
          </div>
        );
      })}
    </Top>
  );
};

const NameCard: React.FC<{ o: Extract<Overlay, { kind: "nameCard" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  const line = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Top exit={exit} exitY={exitY} top={200}>
      <div style={{ ...glass(), borderRadius: 30, padding: "22px 46px 26px", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.7 + 0.3 * enter})`, opacity: enter }}>
        <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: YELLOW, textShadow }}>MEET</div>
        <Letters text={o.name.toUpperCase()} frame={frame} fps={fps} delay={5} style={{ fontFamily: anton, fontSize: 112, color: "white", letterSpacing: 3, textShadow }} />
        <div style={{ height: 6, width: 480 * line, background: RED, borderRadius: 3, margin: "4px 0 12px" }} />
        <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 32, color: "white", textShadow, opacity: interpolate(frame, [12, 22], [0, 1], clamp) }}>{o.role}</div>
      </div>
    </Top>
  );
};

const Info: React.FC<{ o: Extract<Overlay, { kind: "info" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  return (
    <Top exit={exit} exitY={exitY} top={180}>
      <div style={{ ...glass(0.8), borderRadius: 30, padding: "26px 44px", transform: `scale(${0.75 + 0.25 * enter})`, opacity: enter, borderColor: "rgba(226,27,45,0.8)" }}>
        <div style={{ fontFamily: anton, fontSize: 66, color: "white", letterSpacing: 3, textShadow }}>
          <span style={{ color: RED }}>G</span>CON 2026 CONVOCATION
        </div>
        {o.rows.map((r, i) => {
          const s = spring({ frame: frame - 8 - i * 7, fps, config: { damping: 14 } });
          return (
            <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: montserrat, fontWeight: 800, fontSize: 42, color: "white", padding: "8px 0", opacity: s, transform: `translateX(${(1 - s) * 80}px)`, textShadow }}>
              <span>{r.icon}</span>
              {r.text}
            </div>
          );
        })}
      </div>
    </Top>
  );
};

const BigWord: React.FC<{ o: Extract<Overlay, { kind: "bigWord" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, exit, exitY } = useEnvelope(dur);
  const s = spring({ frame, fps, config: { damping: 9, stiffness: 190, mass: 0.6 } });
  const sub = spring({ frame: frame - 8, fps, config: { damping: 16 } });
  const track = interpolate(frame, [0, 40], [24, 4], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Top exit={exit} exitY={exitY} top={210}>
      <div style={{ fontFamily: anton, fontSize: 156, color: "white", letterSpacing: track, transform: `scale(${0.5 + 0.5 * s})`, textShadow: `0 0 40px ${RED}, 0 8px 30px rgba(0,0,0,0.6)`, whiteSpace: "nowrap" }}>{o.text}</div>
      {o.sub ? <div style={{ ...glass(), borderRadius: 40, padding: "6px 24px", fontFamily: montserrat, fontWeight: 800, fontSize: 34, color: "white", letterSpacing: 6, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`, textShadow }}>{o.sub}</div> : null}
    </Top>
  );
};

const Confused: React.FC<{ dur: number }> = ({ dur }) => {
  const { frame, fps, exit, exitY } = useEnvelope(dur);
  const s = spring({ frame, fps, config: { damping: 8, stiffness: 180, mass: 0.6 } });
  const wobble = Math.sin(frame / 4) * 3 * Math.max(0, 1 - frame / 40);
  return (
    <>
      {new Array(9).fill(0).map((_, i) => {
        const x = 80 + random(`qx${i}`) * 900;
        const y0 = 700 - random(`qy${i}`) * 520;
        const d = 6 + i * 3;
        const a = spring({ frame: frame - d, fps, config: { damping: 12 } });
        const float = Math.sin((frame + i * 20) / 12) * 14;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y0 + float, fontFamily: anton, fontSize: 60 + random(`qs${i}`) * 70, color: i % 3 === 0 ? YELLOW : "white", opacity: a * 0.85 * exit, transform: `scale(${a}) rotate(${(random(`qr${i}`) - 0.5) * 40}deg)`, textShadow }}>?</div>
        );
      })}
      <Top exit={exit} exitY={exitY} top={230}>
        <div style={{ fontFamily: anton, fontSize: 150, color: "white", transform: `scale(${0.4 + 0.6 * s}) rotate(${wobble}deg)`, textShadow }}>CONFUSED?</div>
        <div style={{ ...glass(), borderRadius: 40, padding: "6px 26px", fontFamily: montserrat, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: "white", textShadow, opacity: interpolate(frame, [10, 20], [0, 1], clamp) }}>WHICH CAREER TO CHOOSE?</div>
      </Top>
    </>
  );
};

const DemandChart: React.FC<{ dur: number }> = ({ dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  const bars = [0.28, 0.4, 0.52, 0.7, 0.95];
  const line = interpolate(frame, [12, 45], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const W = 560;
  const H = 230;
  const pts = bars.map((b, i) => [40 + i * ((W - 80) / 4), H - b * (H - 20)]);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1] - 18}`).join(" ");
  return (
    <Top exit={exit} exitY={exitY} top={170}>
      <div style={{ ...glass(), borderRadius: 30, padding: "22px 34px", transform: `scale(${0.75 + 0.25 * enter})`, opacity: enter }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: W }}>
          <div style={{ fontFamily: anton, fontSize: 62, color: "white", letterSpacing: 2, textShadow }}>DATA ANALYTICS</div>
          <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 30, color: "white", background: GREEN, borderRadius: 30, padding: "6px 16px", transform: `scale(${spring({ frame: frame - 30, fps, config: { damping: 9 } })})` }}>▲ HIGH DEMAND</div>
        </div>
        <svg width={W} height={H} style={{ marginTop: 10, overflow: "visible" }}>
          {bars.map((b, i) => {
            const g = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14 } });
            const h = b * (H - 20) * g;
            return <rect key={i} x={pts[i][0] - 32} y={H - h} width={64} height={h} rx={10} fill={i === bars.length - 1 ? RED : "rgba(255,255,255,0.75)"} />;
          })}
          <path d={path} fill="none" stroke={YELLOW} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
        </svg>
      </div>
    </Top>
  );
};

const TOOLS = [
  { name: "Advanced Excel", tag: "X", color: "#1D6F42", at: 0.1 },
  { name: "SQL", tag: "SQL", color: "#2F6DB5", at: 0.85 },
  { name: "Power BI", tag: "BI", color: "#F2C811", at: 1.45 },
];
const Tools: React.FC<{ dur: number }> = ({ dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  return (
    <Top exit={exit} exitY={exitY} top={180}>
      <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 32, letterSpacing: 7, color: "white", textShadow, opacity: enter, marginBottom: 18 }}>SKILLS I MASTERED</div>
      <div style={{ display: "flex", gap: 26 }}>
        {TOOLS.map((t, i) => {
          const s = spring({ frame: frame - Math.round(t.at * fps), fps, config: { damping: 10, stiffness: 180, mass: 0.6 } });
          const tick = spring({ frame: frame - Math.round((2.4 + i * 0.25) * fps), fps, config: { damping: 9, stiffness: 220 } });
          return (
            <div key={t.name} style={{ ...glass(), width: 290, height: 280, borderRadius: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, transform: `translateY(${(1 - s) * 200}px) scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * (i - 1) * 14}deg)`, opacity: s > 0.01 ? 1 : 0, position: "relative" }}>
              <div style={{ width: 120, height: 120, borderRadius: 26, background: t.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: anton, fontSize: t.tag.length > 2 ? 48 : 64, color: t.tag === "BI" ? "#222" : "white", boxShadow: `0 10px 30px ${t.color}99` }}>{t.tag}</div>
              <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 34, color: "white", textShadow, textAlign: "center" }}>{t.name}</div>
              <div style={{ position: "absolute", top: -16, right: -16, width: 56, height: 56, borderRadius: 28, background: GREEN, color: "white", fontSize: 32, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: montserrat, transform: `scale(${tick})`, boxShadow: `0 0 16px ${GREEN}` }}>✔</div>
            </div>
          );
        })}
      </div>
    </Top>
  );
};

const Dashboard: React.FC<{ dur: number }> = ({ dur }) => {
  const { frame, enter, exit, exitY } = useEnvelope(dur);
  const count = (to: number, d: number) => Math.round(interpolate(frame, [d, d + 30], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const line = interpolate(frame, [10, 55], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const kpis = [
    { label: "ROWS", value: `${count(25, 6)}K+` },
    { label: "PROJECTS", value: `${count(6, 10)}` },
    { label: "INSIGHTS", value: `${count(98, 14)}%` },
  ];
  return (
    <Top exit={exit} exitY={exitY} top={170}>
      <div style={{ ...glass(), borderRadius: 30, padding: "20px 30px 24px", width: 800, transform: `scale(${0.75 + 0.25 * enter}) perspective(1200px) rotateX(${(1 - enter) * 25}deg)`, opacity: enter }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ background: RED, color: "white", fontFamily: montserrat, fontWeight: 800, fontSize: 24, padding: "4px 12px", borderRadius: 8 }}>LIVE</span>
          <span style={{ fontFamily: anton, fontSize: 56, color: "white", letterSpacing: 2, textShadow }}>PROJECTS ON REAL DATA</span>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 14 }}>
          {kpis.map((k) => (
            <div key={k.label} style={{ flex: 1, background: "rgba(0,0,0,0.22)", borderRadius: 18, padding: "10px 16px" }}>
              <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 22, color: "rgba(255,255,255,0.8)", letterSpacing: 3 }}>{k.label}</div>
              <div style={{ fontFamily: anton, fontSize: 60, color: YELLOW }}>{k.value}</div>
            </div>
          ))}
        </div>
        <svg width={740} height={120} style={{ marginTop: 12 }}>
          <path d="M0,100 C80,90 120,40 200,60 S340,20 420,45 S560,5 740,12" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
          <path d="M0,110 C90,100 160,80 240,85 S380,60 470,70 S620,40 740,48" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
        </svg>
      </div>
    </Top>
  );
};

const Steps: React.FC<{ o: Extract<Overlay, { kind: "steps" }>; dur: number }> = ({ o, dur }) => {
  const { frame, fps, enter, exit, exitY } = useEnvelope(dur);
  const W = 880;
  const gap = W / (o.steps.length - 1 + 0.0001);
  const prog = interpolate(frame, [o.at[0] * fps - 6, o.at[o.at.length - 1] * fps], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <Top exit={exit} exitY={exitY} top={190}>
      <div style={{ ...glass(), borderRadius: 30, padding: "22px 50px 30px", transform: `scale(${0.75 + 0.25 * enter})`, opacity: enter }}>
        <div style={{ fontFamily: anton, fontSize: 60, color: "white", letterSpacing: 3, textAlign: "center", textShadow }}>{o.title}</div>
        <div style={{ position: "relative", width: W, height: 190, marginTop: 10 }}>
          <div style={{ position: "absolute", top: 46, left: 0, width: W, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.3)" }} />
          <div style={{ position: "absolute", top: 46, left: 0, width: W * prog, height: 10, borderRadius: 5, background: `linear-gradient(90deg, ${RED}, ${YELLOW})`, boxShadow: `0 0 14px ${RED}` }} />
          {o.steps.map((st, i) => {
            const on = spring({ frame: frame - Math.round(o.at[i] * fps), fps, config: { damping: 9, stiffness: 220 } });
            return (
              <div key={st} style={{ position: "absolute", left: i * gap - 110, top: 0, width: 220, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 100, height: 100, borderRadius: 50, background: on > 0.5 ? GREEN : "rgba(255,255,255,0.35)", border: "4px solid white", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: montserrat, fontWeight: 800, fontSize: 44, color: "white", transform: `scale(${0.8 + 0.25 * on})`, boxShadow: on > 0.5 ? `0 0 24px ${GREEN}` : "none" }}>{on > 0.5 ? "✔" : i + 1}</div>
                <div style={{ marginTop: 12, fontFamily: montserrat, fontWeight: 800, fontSize: 30, color: "white", textAlign: "center", textShadow }}>{st}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Top>
  );
};

export const OverlayView: React.FC<{ o: Overlay; dur: number }> = ({ o, dur }) => {
  switch (o.kind) {
    case "headline":
      return <Headline o={o} dur={dur} />;
    case "chips":
      return <Chips o={o} dur={dur} />;
    case "nameCard":
      return <NameCard o={o} dur={dur} />;
    case "info":
      return <Info o={o} dur={dur} />;
    case "bigWord":
      return <BigWord o={o} dur={dur} />;
    case "confused":
      return <Confused dur={dur} />;
    case "demandChart":
      return <DemandChart dur={dur} />;
    case "tools":
      return <Tools dur={dur} />;
    case "dashboard":
      return <Dashboard dur={dur} />;
    case "steps":
      return <Steps o={o} dur={dur} />;
  }
};

/** Soft flash used on regular cuts. */
export const CutFlash: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2, 7], [0.35, 0.2, 0], clamp) * strength;
  return <div style={{ position: "absolute", inset: 0, background: "white", opacity: o }} />;
};

/** Warm film light leak sweeping across the frame. */
export const LightLeak: React.FC<{ dur: number; seed?: number }> = ({ dur, seed = 0 }) => {
  const frame = useCurrentFrame();
  const p = frame / dur;
  const o = interpolate(p, [0, 0.35, 1], [0, 0.85, 0], clamp);
  const x = interpolate(p, [0, 1], [-30, 110]);
  const y = 30 + random(`leak${seed}`) * 40;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        mixBlendMode: "screen",
        opacity: o,
        background: `radial-gradient(ellipse 55% 70% at ${x}% ${y}%, rgba(255,170,60,0.95), rgba(255,60,40,0.55) 40%, transparent 70%), radial-gradient(ellipse 40% 50% at ${x - 25}% ${100 - y}%, rgba(255,90,120,0.6), transparent 70%)`,
      }}
    />
  );
};
