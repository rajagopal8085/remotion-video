/**
 * Full-screen animated explainer scenes (motion graphics) used instead of
 * footage where the speaker is reading from notes.
 */
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { anton, C, poppins } from "./theme";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useSpring = (delay = 0, damping = 14, stiffness = 140) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

/* ------------------------------------------------------------------ */
/* Shared animated background                                          */
/* ------------------------------------------------------------------ */

export const BrandBG: React.FC<{ tone?: "blue" | "dark" | "red" }> = ({ tone = "blue" }) => {
  const frame = useCurrentFrame();
  const bg =
    tone === "blue"
      ? `radial-gradient(circle at 50% 28%, #1656b8 0%, ${C.blue} 35%, ${C.navy} 80%)`
      : tone === "red"
        ? `radial-gradient(circle at 50% 30%, #ff3b3b 0%, ${C.red} 40%, #5a0006 90%)`
        : `radial-gradient(circle at 50% 35%, #142a55 0%, #070d1c 75%)`;
  const shift = (frame * 0.6) % 60;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {/* moving perspective grid */}
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          backgroundPosition: `0 ${shift}px`,
          transform: "perspective(600px) rotateX(55deg) translateY(380px) scale(2.2)",
          transformOrigin: "50% 100%",
        }}
      />
      {/* floating particles */}
      {new Array(26).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 720;
        const sp = 0.4 + random(`s${i}`) * 1.2;
        const y = 1280 - ((frame * sp + random(`y${i}`) * 1280) % 1400);
        const r = 2 + random(`r${i}`) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r,
              height: r,
              borderRadius: r,
              background: i % 5 === 0 ? C.gold : "white",
              opacity: 0.25 + random(`o${i}`) * 0.4,
              boxShadow: "0 0 10px rgba(255,255,255,0.8)",
            }}
          />
        );
      })}
      {/* soft light sweep */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.07) ${40 + Math.sin(frame / 30) * 10}%, transparent 60%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Title: React.FC<{ kicker?: string; text: string; top?: number; delay?: number; color?: string }> = ({
  kicker,
  text,
  top = 140,
  delay = 0,
  color = C.white,
}) => {
  const p = useSpring(delay, 13);
  return (
    <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center" }}>
      {kicker && (
        <div
          style={{
            display: "inline-block",
            background: C.red,
            color: "white",
            fontFamily: poppins,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3,
            padding: "6px 16px",
            borderRadius: 6,
            transform: `scale(${p})`,
          }}
        >
          {kicker}
        </div>
      )}
      <div
        style={{
          marginTop: 14,
          fontFamily: anton,
          fontSize: 60,
          lineHeight: 1.05,
          color,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
          textShadow: "0 6px 30px rgba(0,0,0,0.45)",
        }}
        dangerouslySetInnerHTML={{ __html: text }}
      />
    </div>
  );
};

const hl = (t: string, c: string = C.gold) => `<span style="color:${c}">${t}</span>`;

/* ------------------------------------------------------------------ */
/* Globe                                                                */
/* ------------------------------------------------------------------ */

const Globe: React.FC<{ size: number; spin?: number }> = ({ size, spin = 1 }) => {
  const frame = useCurrentFrame();
  const rot = (frame * 1.2 * spin) % 360;
  const meridians = [0, 30, 60, 90, 120, 150];
  return (
    <svg width={size} height={size} viewBox="-110 -110 220 220">
      <defs>
        <radialGradient id="gl" cx="35%" cy="30%">
          <stop offset="0%" stopColor="#5fa8ff" />
          <stop offset="60%" stopColor="#1b5fc4" />
          <stop offset="100%" stopColor="#0a2a66" />
        </radialGradient>
      </defs>
      <circle r="100" fill="url(#gl)" />
      {[-60, -30, 0, 30, 60].map((lat) => {
        const ry = 100 * Math.cos((lat * Math.PI) / 180);
        const y = 100 * Math.sin((lat * Math.PI) / 180);
        return <ellipse key={lat} cx={0} cy={y} rx={ry} ry={ry * 0.12} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} />;
      })}
      {meridians.map((m) => {
        const a = (((m + rot) % 180) * Math.PI) / 180;
        const rx = Math.abs(100 * Math.cos(a));
        return <ellipse key={m} cx={0} cy={0} rx={rx} ry={100} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} />;
      })}
      {/* city dots */}
      {new Array(14).fill(0).map((_, i) => {
        const lon = ((random(`lon${i}`) * 360 + rot) % 360) - 180;
        const lat = (random(`lat${i}`) - 0.5) * 120;
        if (Math.abs(lon) > 90) return null;
        const x = 100 * Math.cos((lat * Math.PI) / 180) * Math.sin((lon * Math.PI) / 180);
        const y = -100 * Math.sin((lat * Math.PI) / 180);
        return <circle key={i} cx={x} cy={y} r={3.2} fill={C.gold} opacity={0.9} />;
      })}
      <circle r="100" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: big "3 things" hook number (overlay on footage)              */
/* ------------------------------------------------------------------ */

export const HookThree: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useSpring(0, 10, 160);
  const q = useSpring(8, 14);
  const ring = interpolate(frame, [0, 30], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", width: 190, height: 190, transform: `scale(${p})` }}>
          <svg width={190} height={190} style={{ position: "absolute" }}>
            <circle cx={95} cy={95} r={86} fill={C.red} />
            <circle
              cx={95}
              cy={95}
              r={86}
              fill="none"
              stroke={C.gold}
              strokeWidth={7}
              strokeDasharray={540}
              strokeDashoffset={540 * (1 - ring)}
              transform="rotate(-90 95 95)"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: anton,
              fontSize: 130,
              color: "white",
            }}
          >
            3
          </div>
        </div>
        <div
          style={{
            marginTop: 16,
            background: "white",
            color: C.navy,
            fontFamily: anton,
            fontSize: 46,
            padding: "6px 22px",
            transform: `translateY(${interpolate(q, [0, 1], [30, 0])}px)`,
            opacity: q,
            boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
          }}
        >
          THINGS TO CHECK
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: poppins,
            fontWeight: 800,
            fontSize: 28,
            color: "white",
            letterSpacing: 1,
            textShadow: "0 3px 14px rgba(0,0,0,0.8)",
            opacity: q,
          }}
        >
          BEFORE YOU JOIN ANY SAP COURSE
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: abroad dream → SAP Global Certification required             */
/* ------------------------------------------------------------------ */

export const SceneAbroad: React.FC = () => {
  const frame = useCurrentFrame();
  const g = useSpring(0, 16);
  const jobs = [
    { t: "SAP Consultant", l: "Germany", d: 14 },
    { t: "SAP Finance Analyst", l: "UAE", d: 24 },
    { t: "SAP Specialist", l: "Canada", d: 34 },
  ];
  const stamp = useSpring(70, 9, 200);
  const plane = interpolate(frame, [0, 90], [0, 1], cl);
  const px = interpolate(plane, [0, 1], [-80, 760]);
  const py = 500 - Math.sin(plane * Math.PI) * 160;
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <Title kicker="THE DREAM" text={`A CAREER ${hl("ABROAD")}`} top={120} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${g})` }}>
        <Globe size={300} />
      </div>
      <div style={{ position: "absolute", left: px, top: py, fontSize: 56, transform: "rotate(20deg)" }}>✈️</div>
      <div style={{ position: "absolute", top: 615, left: 50, right: 50 }}>
        {jobs.map((j, i) => {
          const p = spring({ frame: frame - j.d, fps: 30, config: { damping: 14 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(255,255,255,0.95)",
                borderRadius: 14,
                padding: "12px 18px",
                margin: "10px 0",
                transform: `translateX(${interpolate(p, [0, 1], [i % 2 ? 500 : -500, 0])}px)`,
                boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
              }}
            >
              <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: 24, color: C.navy }}>💼 {j.t}</div>
              <div style={{ fontFamily: poppins, fontWeight: 700, fontSize: 20, color: "#555" }}>📍 {j.l}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 860,
          left: 60,
          right: 60,
          textAlign: "center",
          transform: `scale(${interpolate(stamp, [0, 1], [2.5, 1])}) rotate(-4deg)`,
          opacity: stamp,
        }}
      >
        <div
          style={{
            display: "inline-block",
            border: `5px solid ${C.gold}`,
            color: C.gold,
            fontFamily: anton,
            fontSize: 38,
            padding: "8px 18px",
            borderRadius: 10,
            background: "rgba(0,0,0,0.35)",
          }}
        >
          REQUIRED: SAP GLOBAL CERTIFICATION
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: too many ads on social media                                  */
/* ------------------------------------------------------------------ */

export const SceneAds: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useSpring(0, 15);
  const ads = ["LEARN SAP IN 30 DAYS!", "SAP CERTIFICATE 🎓", "100% JOB GUARANTEE?!", "SAP COURSE – LIMITED OFFER", "GET CERTIFIED FAST!", "SAP + PLACEMENT ✈️"];
  const scroll = frame * 6;
  return (
    <AbsoluteFill>
      <BrandBG tone="dark" />
      <Title kicker="SOCIAL MEDIA" text={`SO MANY ${hl("ADS...", C.red)}`} top={110} />
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 190,
          width: 340,
          height: 540,
          borderRadius: 44,
          background: "#111",
          border: "10px solid #2b2b2b",
          overflow: "hidden",
          transform: `scale(${p}) rotate(${interpolate(p, [0, 1], [-10, -3])}deg)`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ position: "absolute", top: -scroll % 900, left: 0, right: 0 }}>
          {[...ads, ...ads, ...ads].map((a, i) => (
            <div
              key={i}
              style={{
                margin: 12,
                height: 130,
                borderRadius: 16,
                background: [`#ff7a00`, `#7b2ff7`, `#e3141b`, `#00a3ff`, `#14b86a`, `#ffb703`][i % 6],
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: 12,
                fontFamily: anton,
                fontSize: 30,
                color: "white",
                lineHeight: 1.05,
              }}
            >
              {a}
            </div>
          ))}
        </div>
      </div>
      {/* confusion marks */}
      {[0, 1, 2].map((i) => {
        const q = spring({ frame: frame - 20 - i * 10, fps: 30, config: { damping: 8 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: [380, 560, 760][i],
              left: [90, 570, 110][i],
              fontFamily: anton,
              fontSize: 90,
              color: C.gold,
              transform: `scale(${q}) rotate(${[-15, 12, -8][i] + Math.sin(frame / 6 + i) * 6}deg)`,
              textShadow: "0 0 30px rgba(255,197,49,0.6)",
            }}
          >
            ?
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 890,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: poppins,
          fontWeight: 800,
          fontSize: 30,
          color: "white",
          opacity: interpolate(frame, [40, 55], [0, 1], cl),
        }}
      >
        Which one is <span style={{ color: C.gold }}>genuine?</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: verify authorisation on the official site                    */
/* ------------------------------------------------------------------ */

export const SceneVerify: React.FC = () => {
  const frame = useCurrentFrame();
  const url = "sapindiacareer.com/institutes";
  const card = useSpring(0, 15);
  const typed = Math.floor(interpolate(frame, [20, 20 + url.length * 1.6], [0, url.length], cl));
  const loaded = frame > 80;
  const rows = ["India", "Kerala"];
  const stamp = useSpring(185, 9, 200);
  const cursorX = interpolate(frame, [120, 160], [600, 470], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const cursorY = interpolate(frame, [120, 160], [1000, 760], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <Title kicker="CHECK #1" text={`IS THE INSTITUTE<br/>${hl("SAP AUTHORISED?")}`} top={110} />
      <div
        style={{
          position: "absolute",
          top: 340,
          left: 40,
          right: 40,
          borderRadius: 20,
          overflow: "hidden",
          background: "white",
          transform: `translateY(${interpolate(card, [0, 1], [500, 0])}px)`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ background: "#e9edf3", padding: "14px 16px", display: "flex", gap: 8, alignItems: "center" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
          ))}
          <div style={{ marginLeft: 10, flex: 1, background: "white", borderRadius: 22, padding: "10px 16px", fontFamily: poppins, fontWeight: 600, fontSize: 23, color: "#1b1b1b" }}>
            🔒 {url.slice(0, typed)}
            <span style={{ opacity: frame % 20 < 10 && typed < url.length ? 1 : 0 }}>|</span>
          </div>
        </div>
        {/* loading bar */}
        <div style={{ height: 5, background: "#e9edf3" }}>
          <div style={{ height: 5, width: `${interpolate(frame, [62, 82], [0, 100], cl)}%`, background: C.blue }} />
        </div>
        <div style={{ padding: "20px 24px 22px", minHeight: 260 }}>
          <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: 28, color: C.navy, opacity: loaded ? 1 : 0 }}>Authorised Education Partners</div>
          <div style={{ fontFamily: poppins, fontWeight: 500, fontSize: 19, color: "#666", marginBottom: 14, opacity: loaded ? 1 : 0 }}>
            Find SAP authorised institutes near you
          </div>
          {rows.map((r, i) => {
            const q = spring({ frame: frame - 90 - i * 12, fps: 30, config: { damping: 14 } });
            const active = i === 1 && frame > 160;
            return (
              <div
                key={r}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  border: `2px solid ${active ? C.blue : "#dde3ec"}`,
                  background: active ? "#eaf2ff" : "white",
                  borderRadius: 12,
                  padding: "14px 18px",
                  margin: "10px 0",
                  opacity: q,
                  transform: `translateY(${interpolate(q, [0, 1], [20, 0])}px)`,
                  fontFamily: poppins,
                  fontWeight: 700,
                  fontSize: 24,
                  color: C.navy,
                }}
              >
                <span>📍 {r}</span>
                <span style={{ color: C.blue }}>View institutes ›</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* pointer */}
      <div style={{ position: "absolute", left: cursorX, top: cursorY, fontSize: 48, opacity: interpolate(frame, [115, 125], [0, 1], cl) }}>👆</div>
      <div
        style={{
          position: "absolute",
          top: 860,
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `scale(${interpolate(stamp, [0, 1], [2.4, 1])}) rotate(-3deg)`,
          opacity: stamp,
        }}
      >
        <span style={{ display: "inline-block", background: "#1DB954", color: "white", fontFamily: anton, fontSize: 44, padding: "8px 26px", borderRadius: 12, boxShadow: "0 12px 30px rgba(29,185,84,0.5)" }}>
          ✓ VERIFY BEFORE YOU JOIN
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: certificates                                                  */
/* ------------------------------------------------------------------ */

const CertPaper: React.FC<{ title: string; issuer: string; seal: string; sealColor: string; w?: number }> = ({ title, issuer, seal, sealColor, w = 520 }) => (
  <div
    style={{
      width: w,
      background: "linear-gradient(180deg,#fffdf6,#f4efe0)",
      border: "10px solid #d9c38a",
      outline: "2px solid #b9a061",
      outlineOffset: -18,
      padding: "34px 30px 30px",
      textAlign: "center",
      position: "relative",
      boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
    }}
  >
    <div style={{ fontFamily: poppins, fontWeight: 600, letterSpacing: 6, fontSize: 16, color: "#7a6a3a" }}>CERTIFICATE</div>
    <div style={{ fontFamily: anton, fontSize: 38, color: C.navy, marginTop: 8, lineHeight: 1.1 }}>{title}</div>
    <div style={{ margin: "18px auto", width: "70%", height: 2, background: "#cdbb85" }} />
    <div style={{ fontFamily: poppins, fontWeight: 500, fontSize: 18, color: "#444" }}>This is to certify that the candidate has</div>
    <div style={{ fontFamily: poppins, fontWeight: 500, fontSize: 18, color: "#444" }}>successfully completed the programme.</div>
    <div style={{ marginTop: 22, fontFamily: poppins, fontWeight: 700, fontSize: 19, color: "#333" }}>Issued by: {issuer}</div>
    <div
      style={{
        position: "absolute",
        right: 22,
        bottom: 18,
        width: 82,
        height: 82,
        borderRadius: 41,
        background: sealColor,
        color: "white",
        fontFamily: anton,
        fontSize: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        lineHeight: 1.05,
        boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
      }}
    >
      {seal}
    </div>
  </div>
);

export const SceneEndUser: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useSpring(6, 15);
  const st = useSpring(60, 8, 220);
  return (
    <AbsoluteFill>
      <BrandBG tone="dark" />
      <Title kicker="CHECK #2" text={`WHAT IS AN<br/>${hl("END-USER CERTIFICATE?")}`} top={110} />
      <div style={{ position: "absolute", top: 370, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateY(${interpolate(p, [0, 1], [600, 0])}px) rotate(${interpolate(p, [0, 1], [8, -2])}deg)` }}>
        <CertPaper title="COURSE COMPLETION" issuer="The Training Institute" seal="INSTITUTE SEAL" sealColor="#8a8a8a" />
      </div>
      <div
        style={{
          position: "absolute",
          top: 490,
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `scale(${interpolate(st, [0, 1], [3, 1])}) rotate(-12deg)`,
          opacity: st,
        }}
      >
        <span style={{ display: "inline-block", border: `6px solid ${C.red}`, color: C.red, fontFamily: anton, fontSize: 52, padding: "6px 20px", borderRadius: 8, background: "rgba(255,255,255,0.85)" }}>
          INSTITUTE-LEVEL ONLY
        </span>
      </div>
      <div style={{ position: "absolute", top: 800, left: 50, right: 50, textAlign: "center", fontFamily: poppins, fontWeight: 700, fontSize: 28, color: "white", opacity: interpolate(frame, [70, 85], [0, 1], cl) }}>
        Just a course-completion certificate<br />given by the institution
      </div>
    </AbsoluteFill>
  );
};

export const SceneGlobal: React.FC = () => {
  const frame = useCurrentFrame();
  const g = useSpring(0, 16);
  const c = useSpring(25, 14);
  const b = useSpring(70, 9, 200);
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <Title kicker="CHECK #2" text={`${hl("SAP GLOBAL")}<br/>CERTIFICATION`} top={110} />
      <div style={{ position: "absolute", top: 290, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${g})`, opacity: 0.95 }}>
        <Globe size={380} spin={0.6} />
      </div>
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateY(${interpolate(c, [0, 1], [700, 0])}px) rotate(${interpolate(c, [0, 1], [-8, 2])}deg)` }}>
        <CertPaper title="SAP GLOBAL CERTIFICATION" issuer="SAP · Germany" seal="SAP GERMANY" sealColor={C.blue} w={500} />
      </div>
      <div style={{ position: "absolute", top: 880, left: 0, right: 0, textAlign: "center", transform: `scale(${b})` }}>
        <span style={{ display: "inline-block", background: "#1DB954", color: "white", fontFamily: anton, fontSize: 44, padding: "8px 26px", borderRadius: 12, boxShadow: "0 12px 30px rgba(29,185,84,0.5)" }}>
          ✓ VALID WORLDWIDE
        </span>
      </div>
      {/* sparkle */}
      <AbsoluteFill style={{ background: `linear-gradient(110deg, transparent 40%, rgba(255,255,255,0.25) ${interpolate(frame % 75, [0, 75], [0, 140])}%, transparent 100%)`, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: certified consultant vs just a trainer                        */
/* ------------------------------------------------------------------ */

export const SceneConsultant: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useSpring(10, 14);
  const b = useSpring(40, 14);
  const v = useSpring(25, 8, 200);
  const verdict = useSpring(150, 10, 180);
  const card = (icon: string, title: string, sub: string, ok: boolean, p: number, dim: boolean) => (
    <div
      style={{
        width: 290,
        background: "white",
        borderRadius: 22,
        padding: "26px 16px",
        textAlign: "center",
        transform: `translateY(${interpolate(p, [0, 1], [500, 0])}px) scale(${dim ? 0.92 : 1})`,
        opacity: dim ? 0.55 : 1,
        border: `5px solid ${ok ? "#1DB954" : C.red}`,
        boxShadow: ok && !dim ? "0 0 50px rgba(29,185,84,0.55)" : "0 20px 50px rgba(0,0,0,0.4)",
      }}
    >
      <div style={{ fontSize: 96 }}>{icon}</div>
      <div style={{ fontFamily: anton, fontSize: 36, color: C.navy, lineHeight: 1.05, marginTop: 8 }}>{title}</div>
      <div style={{ fontFamily: poppins, fontWeight: 600, fontSize: 19, color: "#444", marginTop: 8 }}>{sub}</div>
      <div style={{ fontSize: 56, marginTop: 8, color: ok ? "#1DB954" : C.red, fontFamily: poppins, fontWeight: 900 }}>{ok ? "✓" : "✗"}</div>
    </div>
  );
  const settle = frame > 150;
  return (
    <AbsoluteFill>
      <BrandBG tone="dark" />
      <Title kicker="CHECK #3" text={`WHO IS<br/>${hl("TRAINING YOU?")}`} top={110} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
        {card("👩‍💼", "CERTIFIED SAP CONSULTANT", "Globally certified · Industry experience", true, a, false)}
        {card("🧑‍🏫", "JUST A TRAINER", "No SAP certification", false, b, settle)}
      </div>
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: anton,
          fontSize: 64,
          color: C.gold,
          transform: `scale(${v})`,
          textShadow: "0 0 30px rgba(255,197,49,0.7)",
        }}
      >
        VS
      </div>
      <div style={{ position: "absolute", top: 860, left: 40, right: 40, textAlign: "center", transform: `scale(${verdict})` }}>
        <span style={{ display: "inline-block", background: C.red, color: "white", fontFamily: anton, fontSize: 40, padding: "8px 24px", borderRadius: 10 }}>
          QUALITY = CERTIFIED CONSULTANT
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: real-time projects (dashboard animation)                      */
/* ------------------------------------------------------------------ */

export const SceneProjects: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useSpring(0, 15);
  const items = ["Live business scenarios", "Real company workflows", "Hands-on SAP system practice", "Guided by a certified consultant"];
  const bars = [0.92, 0.78, 0.85, 0.7, 0.95, 0.8];
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <Title kicker="THE G-TEC WAY" text={`LEARN WITH<br/>${hl("REAL-TIME PROJECTS")}`} top={110} />
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 40,
          right: 40,
          background: "rgba(6,18,44,0.9)",
          borderRadius: 22,
          border: "2px solid rgba(255,255,255,0.15)",
          padding: 24,
          transform: `scale(${p})`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: poppins, fontWeight: 700, color: "white", fontSize: 22 }}>
          <span>📊 PROJECT DASHBOARD</span>
          <span style={{ color: "#1DB954" }}>● LIVE</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 150, marginTop: 20, borderBottom: "2px solid rgba(255,255,255,0.2)" }}>
          {bars.map((h, i) => {
            const g = interpolate(frame, [10 + i * 5, 40 + i * 5], [0, h], { ...cl, easing: Easing.out(Easing.cubic) });
            return <div key={i} style={{ flex: 1, height: `${g * 100}%`, borderRadius: "8px 8px 0 0", background: i % 2 ? C.gold : "#3b8bff" }} />;
          })}
        </div>
        {items.map((it, i) => {
          const q = spring({ frame: frame - 45 - i * 18, fps: 30, config: { damping: 14 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16, opacity: q, transform: `translateX(${interpolate(q, [0, 1], [-60, 0])}px)` }}>
              <div style={{ width: 38, height: 38, borderRadius: 19, background: "#1DB954", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 900, fontFamily: poppins, fontSize: 22, flexShrink: 0 }}>
                ✓
              </div>
              <div style={{ fontFamily: poppins, fontWeight: 700, fontSize: 25, color: "white" }}>{it}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: kinetic reveal over the G-TEC Perumbavoor building           */
/* ------------------------------------------------------------------ */

export const SceneReveal: React.FC<{ lines: string[]; perWord?: number }> = ({ lines, perWord = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let idx = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 120], [1.15, 1.0], cl)})` }}>
        <OffthreadVideo src={staticFile("outro.mp4")} muted playbackRate={0.4} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.38) saturate(0.8) blur(1.5px)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(11,63,140,0.35) 0%, rgba(0,0,0,0.6) 75%)" }} />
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
                    fontSize: red ? 100 : gold ? 78 : 60,
                    lineHeight: 1.05,
                    color: red ? C.red : gold ? C.gold : C.white,
                    opacity: p,
                    transform: `scale(${interpolate(p, [0, 1], [2.2, 1])})`,
                    filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
                    textShadow: red ? "0 0 30px rgba(227,20,27,0.8), 0 4px 0 #000" : "0 0 22px rgba(255,255,255,0.45)",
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
/* Scene: CTA                                                            */
/* ------------------------------------------------------------------ */

export const SceneCTA: React.FC<{ sub: string }> = ({ sub }) => {
  const frame = useCurrentFrame();
  const p = useSpring(0, 13);
  const q = useSpring(10, 14);
  const r = useSpring(22, 10);
  const pulse = 1 + 0.035 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Img src={staticFile("gtec-logo.png")} style={{ width: 400, transform: `scale(${p})` }} />
        <div style={{ fontFamily: poppins, fontWeight: 800, letterSpacing: 12, color: "white", fontSize: 32, marginTop: -40, opacity: p }}>PERUMBAVOOR</div>
        <div
          style={{
            marginTop: 60,
            fontFamily: anton,
            fontSize: 74,
            color: "white",
            textAlign: "center",
            lineHeight: 1.05,
            opacity: q,
            transform: `translateY(${interpolate(q, [0, 1], [40, 0])}px)`,
          }}
        >
          BECOME <span style={{ color: C.gold }}>SAP GLOBAL</span>
          <br />
          CERTIFIED
        </div>
        <div style={{ marginTop: 16, fontFamily: poppins, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.92)", opacity: q }}>{sub}</div>
        <div
          style={{
            marginTop: 50,
            background: C.red,
            color: "white",
            fontFamily: poppins,
            fontWeight: 800,
            fontSize: 32,
            padding: "18px 40px",
            borderRadius: 60,
            transform: `scale(${r * pulse})`,
            boxShadow: "0 12px 40px rgba(227,20,27,0.6)",
          }}
        >
          📞 9446584638 · 9446309309
        </div>
        <div style={{ marginTop: 18, fontFamily: poppins, fontWeight: 700, fontSize: 26, color: C.gold, opacity: r }}>www.gtecperumbavoor.com</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: real screen recording of sapindiacareer.com/institutes        */
/* (G-TEC listed on SAP's official list) inside an animated phone       */
/* ------------------------------------------------------------------ */

export const SceneSapSite: React.FC<{ p1?: number; p2?: number }> = ({ p1 = 2.6, p2 = 6.0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P1 = Math.round(p1 * fps); // SAP page header
  const P2 = Math.round(p2 * fps); // scroll to G-TEC
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  // camera push-in on the phone when G-TEC appears
  const push = interpolate(frame, [P2, P2 + 18], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const phoneScale = interpolate(push, [0, 1], [1, 1.32]);
  const phoneY = interpolate(enter, [0, 1], [900, 0]) + interpolate(push, [0, 1], [0, -40]);
  const url = "sapindiacareer.com/institutes";
  const typed = Math.floor(interpolate(frame, [8, 8 + url.length * 1.3], [0, url.length], cl));
  const titleO = interpolate(push, [0, 1], [1, 0]);
  const ring = spring({ frame: frame - P2 - 20, fps, config: { damping: 12 } });
  const pulse = 1 + 0.03 * Math.sin((frame - P2) / 4);
  const stamp = spring({ frame: frame - P2 - 40, fps, config: { damping: 9, stiffness: 200 } });
  const W = 380, Hh = 682;
  // which part of the recording to show
  const seg = frame < P1 ? 0 : frame < P2 ? 1 : 2;
  const srcStart = [0, Math.max(6.0, 9.4 - (p2 - p1)), 11.5][seg];
  const segFrom = [0, P1, P2][seg];
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <div style={{ opacity: titleO }}>
        <div style={{ position: "absolute", top: 110, left: 40, right: 40, textAlign: "center" }}>
          <span style={{ display: "inline-block", background: C.red, color: "white", fontFamily: poppins, fontWeight: 800, fontSize: 22, letterSpacing: 3, padding: "6px 16px", borderRadius: 6 }}>CHECK #1</span>
          <div style={{ marginTop: 12, fontFamily: anton, fontSize: 52, color: "white", lineHeight: 1.05 }}>
            IS THE INSTITUTE <span style={{ color: C.gold }}>SAP AUTHORISED?</span>
          </div>
        </div>
      </div>
      {/* phone */}
      <div
        style={{
          position: "absolute",
          left: (720 - W) / 2 - 14,
          top: 270,
          transform: `translateY(${phoneY}px) scale(${phoneScale})`,
          transformOrigin: "50% 62%",
        }}
      >
        <div style={{ width: W + 28, height: Hh + 90, borderRadius: 52, background: "#0c0c0f", padding: 14, boxShadow: "0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 3px #2c2c33" }}>
          {/* browser bar */}
          <div style={{ height: 52, borderRadius: "38px 38px 0 0", background: "#f1f3f4", display: "flex", alignItems: "center", padding: "0 18px", gap: 8 }}>
            <div style={{ flex: 1, background: "white", borderRadius: 18, padding: "7px 14px", fontFamily: poppins, fontWeight: 600, fontSize: 17, color: "#202124", whiteSpace: "nowrap", overflow: "hidden" }}>
              🔒 {url.slice(0, typed)}
            </div>
          </div>
          <div style={{ width: W, height: Hh, overflow: "hidden", background: "white", borderRadius: "0 0 38px 38px", position: "relative" }}>
            <Sequence from={segFrom} layout="none">
              <OffthreadVideo
                src={staticFile("sapsite.mp4")}
                trimBefore={Math.round(srcStart * fps)}
                muted
                style={{ width: W, height: Hh, objectFit: "cover" }}
              />
            </Sequence>
            {/* highlight around the G-TEC listing */}
            {seg === 2 && (
              <div
                style={{
                  position: "absolute",
                  left: "6%",
                  right: "6%",
                  top: "31%",
                  height: "40%",
                  borderRadius: 18,
                  border: `5px solid ${C.red}`,
                  boxShadow: `0 0 0 2000px rgba(0,0,0,${0.35 * ring}), 0 0 30px rgba(227,20,27,0.8)`,
                  opacity: ring,
                  transform: `scale(${interpolate(ring, [0, 1], [1.3, 1]) * pulse})`,
                }}
              />
            )}
          </div>
        </div>
      </div>
      {/* verified stamp */}
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, textAlign: "center", transform: `scale(${interpolate(stamp, [0, 1], [2.4, 1])}) rotate(-3deg)`, opacity: stamp }}>
        <span style={{ display: "inline-block", background: "#1DB954", color: "white", fontFamily: anton, fontSize: 40, padding: "8px 24px", borderRadius: 12, boxShadow: "0 12px 30px rgba(29,185,84,0.55)" }}>
          ✓ G-TEC ON SAP&apos;S OFFICIAL LIST
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene: detailed walkthrough of sapindiacareer.com/institutes         */
/* search → open → official list → scroll → G-TEC profile               */
/* ------------------------------------------------------------------ */

type RecSeg = { at: number; rec: number; rate?: number; label: string };
const REC: RecSeg[] = [
  { at: 0.0, rec: 0.6, rate: 0.65, label: "1 · Search the official site" },
  { at: 2.4, rec: 3.8, label: "2 · SAP's institute page opens" },
  { at: 5.2, rec: 6.6, label: "3 · Official list of SAP institutes" },
  { at: 8.0, rec: 10.8, label: "4 · Scroll to find your institute" },
  { at: 10.6, rec: 15.3, label: "5 · G-TEC is on the list ✓" },
];

export const SceneSapDeep: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = REC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
  const seg = REC[idx];
  const segStart = Math.round(seg.at * fps);
  const local = frame - segStart;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const last = REC[REC.length - 1];
  const push = interpolate(t, [last.at, last.at + 0.7], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const phoneScale = interpolate(push, [0, 1], [1, 1.22]);
  const phoneY = interpolate(enter, [0, 1], [900, 0]) + interpolate(push, [0, 1], [0, -95]);
  const url = "sapindiacareer.com/institutes";
  const typed = Math.floor(interpolate(frame, [4, 4 + url.length * 1.1], [0, url.length], cl));
  const titleO = interpolate(push, [0, 1], [1, 0]);
  const ring = spring({ frame: frame - Math.round((last.at + 0.6) * fps), fps, config: { damping: 12 } });
  const pulse = 1 + 0.03 * Math.sin(frame / 4);
  const stamp = spring({ frame: frame - Math.round((last.at + 1.3) * fps), fps, config: { damping: 9, stiffness: 200 } });
  const tap = interpolate(t, [1.75, 2.15], [0, 1], cl);
  const stepP = spring({ frame: local, fps, config: { damping: 14 } });
  const W = 330,
    Hh = 592;
  return (
    <AbsoluteFill>
      <BrandBG tone="blue" />
      <div style={{ opacity: titleO, position: "absolute", top: 105, left: 30, right: 30, textAlign: "center" }}>
        <span style={{ display: "inline-block", background: C.red, color: "white", fontFamily: poppins, fontWeight: 800, fontSize: 22, letterSpacing: 3, padding: "6px 16px", borderRadius: 6 }}>CHECK #1 · AUTHORISATION</span>
        <div style={{ marginTop: 10, fontFamily: anton, fontSize: 50, color: "white", lineHeight: 1.05 }}>
          VERIFY ON <span style={{ color: C.gold }}>SAP&apos;S OFFICIAL SITE</span>
        </div>
      </div>
      {/* step label */}
      <div
        style={{
          position: "absolute",
          top: 238,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleO * stepP,
          transform: `translateY(${(1 - stepP) * 14}px)`,
        }}
      >
        <span style={{ display: "inline-block", background: "rgba(255,255,255,0.95)", color: C.navy, fontFamily: poppins, fontWeight: 800, fontSize: 22, padding: "6px 16px", borderRadius: 30 }}>{seg.label}</span>
      </div>
      {/* phone */}
      <div
        style={{
          position: "absolute",
          left: (720 - W) / 2 - 14,
          top: 288,
          transform: `translateY(${phoneY}px) scale(${phoneScale})`,
          transformOrigin: "50% 62%",
        }}
      >
        <div style={{ width: W + 28, height: Hh + 80, borderRadius: 52, background: "#0c0c0f", padding: 14, boxShadow: "0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 3px #2c2c33" }}>
          <div style={{ height: 52, borderRadius: "38px 38px 0 0", background: "#f1f3f4", display: "flex", alignItems: "center", padding: "0 18px" }}>
            <div style={{ flex: 1, background: "white", borderRadius: 18, padding: "7px 14px", fontFamily: poppins, fontWeight: 600, fontSize: 17, color: "#202124", whiteSpace: "nowrap", overflow: "hidden" }}>
              🔒 {url.slice(0, typed)}
            </div>
          </div>
          <div style={{ width: W, height: Hh - 52 + 52, overflow: "hidden", background: "white", borderRadius: "0 0 38px 38px", position: "relative" }}>
            {REC.map((s, i) =>
              i === idx ? (
                <Sequence key={i} from={Math.round(s.at * fps)} layout="none">
                  <OffthreadVideo
                    src={staticFile("sapsite_full.mp4")}
                    trimBefore={Math.round(s.rec * fps)}
                    playbackRate={s.rate ?? 1}
                    muted
                    style={{ width: W, height: Hh, objectFit: "cover", objectPosition: "50% 0%" }}
                  />
                </Sequence>
              ) : null,
            )}
            {/* tap on the suggestion */}
            {idx === 0 && tap > 0 && tap < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: "38%",
                  top: "9.5%",
                  width: 60,
                  height: 60,
                  marginLeft: -30,
                  marginTop: -30,
                  borderRadius: 30,
                  background: "rgba(66,133,244,0.35)",
                  border: "3px solid rgba(66,133,244,0.9)",
                  transform: `scale(${0.4 + tap * 1.2})`,
                  opacity: 1 - tap,
                }}
              />
            )}
            {idx === 0 && (
              <div style={{ position: "absolute", left: "34%", top: "8%", fontSize: 40, opacity: interpolate(t, [1.2, 1.5, 2.2, 2.4], [0, 1, 1, 0], cl), transform: `translateY(${interpolate(t, [1.2, 1.75], [40, 0], cl)}px)` }}>👆</div>
            )}
            {idx === REC.length - 1 && (
              <div
                style={{
                  position: "absolute",
                  left: "6%",
                  right: "6%",
                  top: "31%",
                  height: "40%",
                  borderRadius: 18,
                  border: `5px solid ${C.red}`,
                  boxShadow: `0 0 0 2000px rgba(0,0,0,${0.35 * ring}), 0 0 30px rgba(227,20,27,0.8)`,
                  opacity: ring,
                  transform: `scale(${interpolate(ring, [0, 1], [1.3, 1]) * pulse})`,
                }}
              />
            )}
          </div>
        </div>
      </div>
      {/* scrolling hint arrows during list */}
      {(idx === 2 || idx === 3) && (
        <div style={{ position: "absolute", right: 70, top: 600, fontSize: 46, color: "white", opacity: 0.85, transform: `translateY(${Math.sin(frame / 5) * 12}px)` }}>⬇</div>
      )}
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, textAlign: "center", transform: `scale(${interpolate(stamp, [0, 1], [2.4, 1])}) rotate(-3deg)`, opacity: stamp }}>
        <span style={{ display: "inline-block", background: "#1DB954", color: "white", fontFamily: anton, fontSize: 40, padding: "8px 24px", borderRadius: 12, boxShadow: "0 12px 30px rgba(29,185,84,0.55)" }}>
          ✓ G-TEC ON SAP&apos;S OFFICIAL LIST
        </span>
      </div>
    </AbsoluteFill>
  );
};
