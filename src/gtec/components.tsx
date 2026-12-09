import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { anton, C, poppins } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ------------------------------------------------------------------ */
/* Footage                                                              */
/* ------------------------------------------------------------------ */

export type ShotProps = {
  src: string; // file in public/clips
  from: number; // seconds into the source clip
  durationInFrames: number;
  zoom?: [number, number]; // ken-burns scale start → end
  originY?: number; // transform-origin Y in %
  originX?: number;
  muted?: boolean;
  volume?: number;
  grade?: "warm" | "cool" | "none";
  punchIn?: boolean; // quick zoom-in at the head of the shot
};

export const Shot: React.FC<ShotProps> = ({
  src,
  from,
  durationInFrames,
  zoom = [1.0, 1.06],
  originX = 50,
  originY = 40,
  muted = false,
  volume = 1,
  grade = "warm",
  punchIn = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (src === "BLACK") return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  const t = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  let scale = interpolate(t, [0, 1], zoom, { easing: Easing.inOut(Easing.quad) });
  if (punchIn) {
    const p = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
    scale *= interpolate(p, [0, 1], [1.18, 1]);
  }
  const filter =
    grade === "warm"
      ? "contrast(1.08) saturate(1.15) brightness(1.03) sepia(0.06)"
      : grade === "cool"
        ? "contrast(1.08) saturate(1.05) hue-rotate(-6deg)"
        : "none";
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          transformOrigin: `${originX}% ${originY}%`,
        }}
      >
        <OffthreadVideo
          src={staticFile(`clips/${src}`)}
          trimBefore={Math.round(from * fps)}
          muted={muted}
          volume={volume}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter }}
        />
      </AbsoluteFill>
      {/* teal-orange cinematic tint + vignette */}
      {grade !== "none" && (
        <>
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(255,170,90,0.07) 0%, rgba(0,0,0,0) 45%, rgba(20,60,110,0.10) 100%)",
              mixBlendMode: "soft-light",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Transitions (overlays placed on top of the cut point)               */
/* ------------------------------------------------------------------ */

/** Warm light-leak flash, centred on its own frame 0..dur (cut sits at dur/2). */
export const LightFlash: React.FC<{ dur?: number; hue?: "warm" | "white" }> = ({
  dur = 16,
  hue = "warm",
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, dur / 2, dur], [0, 1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const x = interpolate(frame, [0, dur], [-30, 130], clamp);
  const core = hue === "warm" ? "255,214,150" : "255,255,255";
  const edge = hue === "warm" ? "255,120,40" : "200,220,255";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          opacity: o,
          mixBlendMode: "screen",
          background: `radial-gradient(circle at ${x}% 40%, rgba(${core},1) 0%, rgba(${edge},0.85) 28%, rgba(${edge},0.0) 70%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: o * 0.85, backgroundColor: `rgba(${core},1)` }} />
    </AbsoluteFill>
  );
};

/** Fast zoom-blur "whip" overlay used on hard cuts. */
export const Dip: React.FC<{ dur?: number; color?: string }> = ({ dur = 12, color = "#000" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, dur / 2, dur], [0, 1, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: color, opacity: o }} />;
};

/* ------------------------------------------------------------------ */
/* Branding                                                             */
/* ------------------------------------------------------------------ */

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 15], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 34,
        left: 26,
        opacity: o,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.55))",
      }}
    >
      <Img src={staticFile("gtec-logo.png")} style={{ width: 150 }} />
      <div
        style={{
          marginTop: -18,
          fontFamily: poppins,
          fontWeight: 800,
          fontSize: 15,
          letterSpacing: 4.2,
          color: C.white,
          paddingLeft: 30,
        }}
      >
        PERUMBAVOOR
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Captions                                                             */
/* ------------------------------------------------------------------ */

export type Cap = { from: number; to: number; text: string }; // seconds, *word* = highlight

/** Bottom captions: chunk pops in, words reveal progressively, *keywords* get a red tag. */
export const Captions: React.FC<{ caps: Cap[]; bottom?: number }> = ({ caps, bottom = 250 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cur = caps.find((c) => t >= c.from && t < c.to);
  if (!cur) return null;
  const local = frame - Math.round(cur.from * fps);
  const len = (cur.to - cur.from) * fps;
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 220 } });
  const words = cur.text.split(" ");
  const revealSpan = Math.max(6, Math.min(len * 0.55, words.length * 5));
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        bottom,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 12px",
        transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])}) translateY(${interpolate(pop, [0, 1], [18, 0])}px)`,
        opacity: interpolate(local, [0, 4, len - 4, len], [0, 1, 1, 0], clamp),
      }}
    >
      {words.map((w, i) => {
        const hl = w.startsWith("*");
        const word = w.replace(/\*/g, "").replace(/~/g, " ");
        const appear = interpolate(local, [(i / words.length) * revealSpan, (i / words.length) * revealSpan + 4], [0, 1], clamp);
        return (
          <span
            key={i}
            style={{
              fontFamily: poppins,
              fontWeight: 800,
              fontSize: 38,
              lineHeight: 1.15,
              color: hl ? C.white : C.white,
              background: hl ? C.red : "transparent",
              padding: hl ? "0 10px 2px" : 0,
              borderRadius: hl ? 8 : 0,
              textTransform: "uppercase",
              opacity: appear,
              transform: `translateY(${(1 - appear) * 10}px)`,
              textShadow: hl
                ? "none"
                : "0 0 2px #000, 0 2px 0 #000, 2px 0 0 #000, -2px 0 0 #000, 0 -2px 0 #000, 0 4px 14px rgba(0,0,0,0.7)",
              boxShadow: hl ? "0 6px 18px rgba(227,20,27,0.45)" : "none",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Lower third                                                          */
/* ------------------------------------------------------------------ */

export const LowerThird: React.FC<{ name: string; title: string; dur: number; top?: number }> = ({
  name,
  title,
  dur,
  top = 700,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const out = interpolate(frame, [dur - 12, dur], [0, 1], clamp);
  const x = interpolate(inP, [0, 1], [-520, 0]) - out * 560;
  const bar = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, top, transform: `translateX(${x}px)` }}>
      <div style={{ display: "flex", alignItems: "stretch" }}>
        <div style={{ width: 12, background: C.red, transform: `scaleY(${bar})` }} />
        <div
          style={{
            background: "rgba(255,255,255,0.96)",
            padding: "10px 26px 8px 18px",
            fontFamily: anton,
            fontSize: 54,
            color: C.navy,
            letterSpacing: 1,
            lineHeight: 1.05,
          }}
        >
          {name}
        </div>
      </div>
      <div
        style={{
          marginLeft: 12,
          background: `linear-gradient(90deg, ${C.red}, ${C.redDeep})`,
          padding: "8px 22px 8px 18px",
          fontFamily: poppins,
          fontWeight: 700,
          fontSize: 22,
          color: C.white,
          display: "inline-block",
        }}
      >
        {title}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Kinetic black-screen text (reference style, upgraded)                */
/* ------------------------------------------------------------------ */

export const KineticText: React.FC<{
  lines: string[]; // *word* = red, _word_ = gold
  perWord?: number;
  bg?: React.ReactNode;
}> = ({ lines, perWord = 6, bg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let idx = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
      {bg}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(11,63,140,0.55) 0%, rgba(0,0,0,0) 65%)",
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 40 }}>
        {lines.map((line, li) => (
          <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, margin: "6px 0" }}>
            {line.split(" ").map((w, wi) => {
              const my = idx++;
              const p = spring({ frame: frame - my * perWord, fps, config: { damping: 12, stiffness: 160 } });
              const red = w.startsWith("*");
              const gold = w.startsWith("_");
              const word = w.replace(/[*_]/g, "").replace(/~/g, " ");
              return (
                <span
                  key={wi}
                  style={{
                    fontFamily: anton,
                    fontSize: red || gold ? 92 : 70,
                    lineHeight: 1.05,
                    color: red ? C.red : gold ? C.gold : C.white,
                    opacity: p,
                    transform: `scale(${interpolate(p, [0, 1], [2.2, 1])})`,
                    filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
                    textShadow: red
                      ? "0 0 30px rgba(227,20,27,0.65)"
                      : "0 0 26px rgba(255,255,255,0.45)",
                    display: "inline-block",
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Info cards                                                            */
/* ------------------------------------------------------------------ */

export const ChapterTag: React.FC<{ num?: string; text: string; dur: number; top?: number }> = ({
  num,
  text,
  dur,
  top = 190,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 15 } });
  const o = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top,
        right: 30,
        display: "flex",
        alignItems: "center",
        opacity: o,
        transform: `translateX(${interpolate(p, [0, 1], [400, 0])}px)`,
        filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.45))",
      }}
    >
      {num && (
        <div
          style={{
            background: C.red,
            color: C.white,
            fontFamily: anton,
            fontSize: 44,
            padding: "4px 16px",
          }}
        >
          {num}
        </div>
      )}
      <div
        style={{
          background: C.white,
          color: C.navy,
          fontFamily: poppins,
          fontWeight: 800,
          fontSize: 24,
          padding: "14px 18px",
          textTransform: "uppercase",
          maxWidth: 470,
          lineHeight: 1.15,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Checklist: React.FC<{ title: string; items: string[]; startEach: number[]; ticks?: boolean }> = ({
  title,
  items,
  startEach,
  ticks = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 16 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 36,
        top: 170,
        background: "rgba(6,28,68,0.88)",
        borderRadius: 22,
        border: "2px solid rgba(255,255,255,0.18)",
        padding: "22px 26px",
        transform: `translateY(${interpolate(p, [0, 1], [-60, 0])}px)`,
        opacity: p,
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ fontFamily: anton, fontSize: 40, color: C.gold, marginBottom: 10, letterSpacing: 0.5 }}>{title}</div>
      {items.map((it, i) => {
        const q = spring({ frame: frame - startEach[i], fps, config: { damping: 13 } });
        const active = ticks && frame >= startEach[i];
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              margin: "10px 0",
              opacity: q,
              transform: `translateX(${interpolate(q, [0, 1], [-40, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                background: C.red,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "white",
                fontFamily: poppins,
                fontWeight: 900,
                fontSize: 24,
                transform: `scale(${interpolate(q, [0, 1], [0.4, 1])})`,
                flexShrink: 0,
              }}
            >
              {active ? "✓" : i + 1}
            </div>
            <div style={{ fontFamily: poppins, fontWeight: 700, fontSize: 25, color: "white", lineHeight: 1.2 }}>{it}</div>
          </div>
        );
      })}
    </div>
  );
};

export const UrlCard: React.FC<{ url: string; label: string }> = ({ url, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 14 } });
  const typed = Math.floor(interpolate(frame, [8, 8 + url.length * 1.2], [0, url.length], clamp));
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 200,
        transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
        opacity: p,
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
      }}
    >
      <div style={{ background: "#e9edf3", padding: "12px 16px", display: "flex", gap: 8, alignItems: "center" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
        <div
          style={{
            marginLeft: 10,
            flex: 1,
            background: "white",
            borderRadius: 20,
            padding: "8px 16px",
            fontFamily: poppins,
            fontWeight: 600,
            fontSize: 22,
            color: "#1b1b1b",
          }}
        >
          🔒 {url.slice(0, typed)}
          <span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span>
        </div>
      </div>
      <div
        style={{
          background: C.white,
          padding: "18px 22px",
          fontFamily: poppins,
          fontWeight: 800,
          fontSize: 26,
          color: C.navy,
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Badge: React.FC<{ line1: string; line2: string; top?: number }> = ({ line1, line2, top = 180 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 11, stiffness: 150 } });
  const shine = interpolate(frame % 60, [0, 30], [-120, 220], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${p})`,
      }}
    >
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${C.blue}, ${C.navy})`,
          border: `3px solid ${C.gold}`,
          borderRadius: 20,
          padding: "16px 28px",
          textAlign: "center",
          boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
        }}
      >
        <div style={{ fontFamily: poppins, fontWeight: 700, fontSize: 22, color: C.gold, letterSpacing: 2 }}>{line1}</div>
        <div style={{ fontFamily: anton, fontSize: 46, color: C.white, lineHeight: 1.1 }}>{line2}</div>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 60,
            left: `${shine}%`,
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))",
            transform: "skewX(-20deg)",
          }}
        />
      </div>
    </div>
  );
};

/** Versus card: End-user certificate ✗ vs SAP Global Certification ✓ */
export const VersusCard: React.FC<{ showRight: number }> = ({ showRight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 14 } });
  const b = spring({ frame: frame - showRight, fps, config: { damping: 12 } });
  const card = (title: string, sub: string, ok: boolean, p: number) => (
    <div
      style={{
        flex: 1,
        background: C.white,
        borderRadius: 18,
        padding: "18px 14px",
        textAlign: "center",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px)`,
        boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
        border: `4px solid ${ok ? "#1DB954" : C.red}`,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 64, lineHeight: 1, color: ok ? "#1DB954" : C.red, fontFamily: poppins, fontWeight: 900 }}>
        {ok ? "✓" : "✗"}
      </div>
      <div style={{ fontFamily: anton, fontSize: 32, color: C.navy, marginTop: 6, lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontFamily: poppins, fontWeight: 600, fontSize: 18, color: "#333", marginTop: 6 }}>{sub}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 190, left: 30, right: 30, display: "flex", gap: 18 }}>
      {card("END-USER CERTIFICATE", "Institute-issued only", false, a)}
      {card("SAP GLOBAL CERTIFICATION", "Issued by SAP · Valid worldwide", true, b)}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* CTA end card (before the G-TEC brand outro)                         */
/* ------------------------------------------------------------------ */

export const CtaCard: React.FC<{ headline: string; sub: string }> = ({ headline, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 14 } });
  const q = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const r = spring({ frame: frame - 20, fps, config: { damping: 10 } });
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 30%, ${C.blue} 0%, ${C.navy} 70%)`,
        alignItems: "center",
        justifyContent: "center",
        padding: 50,
      }}
    >
      <Img src={staticFile("gtec-logo.png")} style={{ width: 360, transform: `scale(${p})` }} />
      <div
        style={{
          fontFamily: poppins,
          fontWeight: 800,
          letterSpacing: 10,
          color: C.white,
          fontSize: 30,
          marginTop: -30,
          opacity: p,
        }}
      >
        PERUMBAVOOR
      </div>
      <div
        style={{
          marginTop: 50,
          fontFamily: anton,
          fontSize: 66,
          color: C.white,
          textAlign: "center",
          lineHeight: 1.08,
          opacity: q,
          transform: `translateY(${interpolate(q, [0, 1], [40, 0])}px)`,
        }}
        dangerouslySetInnerHTML={{ __html: headline }}
      />
      <div
        style={{
          marginTop: 18,
          fontFamily: poppins,
          fontWeight: 600,
          fontSize: 26,
          color: "rgba(255,255,255,0.9)",
          textAlign: "center",
          opacity: q,
        }}
      >
        {sub}
      </div>
      <div
        style={{
          marginTop: 44,
          background: C.red,
          color: C.white,
          fontFamily: poppins,
          fontWeight: 800,
          fontSize: 30,
          padding: "18px 40px",
          borderRadius: 60,
          transform: `scale(${r * pulse})`,
          boxShadow: "0 12px 40px rgba(227,20,27,0.55)",
        }}
      >
        📞 9446584638 · 9446309309
      </div>
      <div style={{ marginTop: 18, fontFamily: poppins, fontWeight: 700, fontSize: 24, color: C.gold, opacity: r }}>
        www.gtecperumbavoor.com
      </div>
    </AbsoluteFill>
  );
};
