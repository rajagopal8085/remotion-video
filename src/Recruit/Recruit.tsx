import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MAL, MONT } from "./fonts";
import {
  C,
  Cue,
  FPS,
  Icon,
  PHONE_DISPLAY,
  Row,
  SEGMENTS,
  Segment,
  TOTAL_FRAMES,
  TOTAL_VACANCIES,
} from "./data";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (s: number) => Math.round(s * FPS);

// ---------- timeline helpers ----------
const STARTS: number[] = [];
SEGMENTS.reduce((acc, s) => {
  STARTS.push(acc);
  return acc + s.dur;
}, 0);

type Card = {
  tag: string;
  tagNo?: number;
  title: string;
  initials?: string;
  logo?: string;
  role?: { t: number; text: string };
  rows: Row[];
};

const cardFor = (seg: Segment): Card | null => {
  if (seg.kind !== "talk") return null;
  if (seg.vacancy) {
    const v = seg.vacancy;
    return {
      tag: `VACANCY ${String(v.no).padStart(2, "0")}`,
      tagNo: v.no,
      title: v.company,
      initials: v.initials,
      logo: v.logo,
      role: v.role,
      rows: v.rows,
    };
  }
  if (seg.id === "intro")
    return {
      tag: "G-TEC PLACEMENT CELL",
      title: "Today's Job Vacancies",
      initials: "",
      role: { t: 2.7, text: "6 Companies Hiring" },
      rows: [
        { t: 5.2, icon: "cap", label: "Open to", value: "Freshers" },
        { t: 7.6, icon: "star", label: "Open to", value: "Experienced Candidates" },
      ],
    };
  if (seg.id === "outro")
    return {
      tag: "G-TEC PERUMBAVOOR",
      title: "Available only through G-TEC Perumbavoor",
      initials: "",
      role: { t: 4.6, text: "Completely Free of Cost" },
      rows: [
        { t: 6.6, icon: "phone", label: "Send your CV to", value: PHONE_DISPLAY, highlight: true },
      ],
    };
  return null;
};

// ---------- icons ----------
const PATHS: Record<Icon, string> = {
  pin: "M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z",
  clock:
    "M12 2a10 10 0 100 20 10 10 0 000-20zm0 2a8 8 0 110 16 8 8 0 010-16zm-1 3v6l5.2 3.1.8-1.3-4.5-2.7V7z",
  brief:
    "M10 3h4a2 2 0 012 2v2h4a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2h4V5a2 2 0 012-2zm0 4h4V5h-4z",
  user: "M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4.4 0-9 2.2-9 5v3h18v-3c0-2.8-4.6-5-9-5z",
  home: "M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z",
  star: "M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z",
  cap: "M12 3L1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z",
  phone:
    "M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25c1.1.37 2.3.57 3.6.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z",
};
const Ico: React.FC<{ name: Icon; size: number; color: string }> = ({ name, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d={PATHS[name]} fill={color} />
  </svg>
);

// ---------- shared pieces ----------
const GLASS: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(10,26,79,.62), rgba(31,63,160,.40))",
  backdropFilter: "blur(18px) saturate(140%)",
  WebkitBackdropFilter: "blur(18px) saturate(140%)",
  border: "1.5px solid rgba(255,255,255,.22)",
  boxShadow: "0 10px 30px rgba(0,0,0,.18)",
};
const SHADOW = "0 2px 10px rgba(0,0,0,.55)";

// presenter frame geometry (keeps face/body clear of all graphics)
const FRAME_SCALE = 0.9;
const FRAME_W = 1080 * FRAME_SCALE;
const FRAME_H = 1920 * FRAME_SCALE;
const FRAME_TOP = 1920 - FRAME_H;

const TopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 34,
        left: 40,
        right: 40,
        height: 96,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: o,
      }}
    >
      <div style={{ ...GLASS, borderRadius: 22, padding: "8px 20px", display: "flex", alignItems: "center" }}>
        <Img src={staticFile("gtec_logo.png")} style={{ height: 70 }} />
      </div>
      <div
        style={{
          ...GLASS,
          background: "rgba(227,20,27,.62)",
          border: "1.5px solid rgba(255,255,255,.35)",
          color: "white",
          borderRadius: 999,
          padding: "10px 24px 10px 12px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 32,
          letterSpacing: 1,
          textShadow: SHADOW,
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: 999,
            width: 46,
            height: 46,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ico name="phone" size={28} color={C.red} />
        </div>
        {PHONE_DISPLAY}
      </div>
    </div>
  );
};

const Dots: React.FC<{ active: number }> = ({ active }) => (
  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
    {Array.from({ length: TOTAL_VACANCIES }).map((_, i) => (
      <div
        key={i}
        style={{
          width: i + 1 === active ? 34 : 12,
          height: 12,
          borderRadius: 6,
          background: i + 1 <= active ? C.red : "rgba(255,255,255,.45)",
        }}
      />
    ))}
  </div>
);

const HeaderCard: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 6, fps, config: { damping: 16, mass: 0.7 } });
  const titleSp = spring({ frame: frame - 12, fps, config: { damping: 18 } });
  const roleSp = card.role ? spring({ frame: frame - f(card.role.t), fps, config: { damping: 15 } }) : 0;
  const long = card.title.length > 24;
  return (
    <div
      style={{
        ...GLASS,
        position: "relative",
        borderRadius: 26,
        padding: "18px 28px 20px 32px",
        transform: `translateY(${interpolate(sp, [0, 1], [-40, 0])}px)`,
        opacity: sp,
        overflow: "hidden",
        borderLeft: `8px solid ${C.red}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 160,
          left: interpolate(frame, [10, 40], [-200, 1100], clamp),
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent)",
          transform: "skewX(-20deg)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div
          style={{
            background: "rgba(227,20,27,.85)",
            color: "white",
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 4,
            padding: "6px 16px",
            borderRadius: 9,
          }}
        >
          {card.tag}
          {card.tagNo ? <span style={{ opacity: 0.75 }}> / 0{TOTAL_VACANCIES}</span> : null}
        </div>
        {card.tagNo ? <Dots active={card.tagNo} /> : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          marginTop: 14,
          opacity: titleSp,
          transform: `translateX(${interpolate(titleSp, [0, 1], [-40, 0])}px)`,
        }}
      >
        {card.logo ? (
          <div style={{ background: "rgba(5,7,13,.85)", borderRadius: 16, padding: "4px 12px" }}>
            <Img src={staticFile(card.logo)} style={{ height: 92 }} />
          </div>
        ) : (
          <>
            {card.initials ? (
              <div
                style={{
                  minWidth: 88,
                  height: 88,
                  borderRadius: 999,
                  background: "rgba(255,255,255,.92)",
                  color: C.navy,
                  fontFamily: MONT,
                  fontWeight: 900,
                  fontSize: card.initials.length > 1 ? 34 : 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `4px solid ${C.red}`,
                }}
              >
                {card.initials}
              </div>
            ) : null}
            <div
              style={{
                fontFamily: MONT,
                fontWeight: 800,
                fontSize: long ? 46 : 56,
                lineHeight: 1.08,
                color: "white",
                textShadow: SHADOW,
              }}
            >
              {card.title}
            </div>
          </>
        )}
      </div>
      {card.role && roleSp > 0.001 ? (
        <div
          style={{
            marginTop: 12,
            opacity: roleSp,
            transform: `translateY(${interpolate(roleSp, [0, 1], [18, 0])}px)`,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ width: 7, alignSelf: "stretch", background: C.gold, borderRadius: 4 }} />
          <div
            style={{
              fontFamily: MONT,
              fontWeight: 800,
              fontSize: card.role.text.length > 28 ? 32 : 42,
              color: C.gold,
              lineHeight: 1.15,
              textShadow: SHADOW,
            }}
          >
            {card.role.text}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const DetailCell: React.FC<{ row: Row; wide: boolean }> = ({ row, wide }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - f(row.t), fps, config: { damping: 15, mass: 0.6 } });
  const subSp =
    row.sub !== undefined ? spring({ frame: frame - f(row.subT ?? row.t), fps, config: { damping: 16 } }) : 0;
  if (sp <= 0.001) return null;
  const hl = row.highlight;
  return (
    <div
      style={{
        ...GLASS,
        background: hl ? "rgba(227,20,27,.58)" : GLASS.background,
        border: hl ? "1.5px solid rgba(255,255,255,.4)" : GLASS.border,
        gridColumn: wide ? "1 / span 2" : undefined,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "14px 16px",
        borderRadius: 20,
        opacity: sp,
        transform: `translateY(${interpolate(sp, [0, 1], [26, 0])}px) scale(${interpolate(sp, [0, 1], [0.92, 1])})`,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          minWidth: 52,
          borderRadius: 999,
          background: hl ? "white" : "rgba(227,20,27,.9)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${interpolate(sp, [0, 1], [-90, 0])}deg)`,
        }}
      >
        <Ico name={row.icon} size={30} color={hl ? C.red : "white"} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div
          style={{
            fontFamily: MONT,
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: 2.2,
            textTransform: "uppercase",
            color: "rgba(255,255,255,.78)",
          }}
        >
          {row.label}
        </div>
        <div
          style={{
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: hl && wide ? 48 : 29,
            color: "white",
            lineHeight: 1.12,
            textShadow: SHADOW,
            letterSpacing: hl && wide ? 2 : 0,
          }}
        >
          {row.value}
        </div>
        {row.sub && subSp > 0.001 ? (
          <div
            style={{
              fontFamily: MONT,
              fontWeight: 600,
              fontSize: 20,
              lineHeight: 1.2,
              color: C.gold,
              marginTop: 4,
              opacity: subSp,
              textShadow: SHADOW,
            }}
          >
            {row.sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const InfoStack: React.FC<{ card: Card }> = ({ card }) => (
  <div
    style={{
      position: "absolute",
      top: 146,
      left: 40,
      right: 40,
      display: "flex",
      flexDirection: "column",
      gap: 12,
    }}
  >
    <HeaderCard card={card} />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {card.rows.map((r, i) => (
        <DetailCell key={i} row={r} wide={card.rows.length === 1} />
      ))}
    </div>
  </div>
);

const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cue = cues.find((c) => t >= c.s && t < c.e);
  if (!cue) return null;
  const local = frame - f(cue.s);
  const o = interpolate(local, [0, 5], [0, 1], clamp);
  const y = interpolate(local, [0, 6], [12, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const heavy = "0 0 3px rgba(0,0,0,.9), 0 2px 6px rgba(0,0,0,.9), 0 4px 18px rgba(0,0,0,.7)";
  return (
    <div
      style={{
        position: "absolute",
        left: 30,
        right: 30,
        bottom: 26,
        textAlign: "center",
        opacity: o,
        transform: `translateY(${y}px)`,
      }}
    >
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 33, lineHeight: 1.2, color: "white", textShadow: heavy }}>
        {cue.en}
      </div>
      <div
        style={{
          fontFamily: MAL,
          fontWeight: 700,
          fontSize: 29,
          lineHeight: 1.38,
          color: C.gold,
          marginTop: 4,
          textShadow: heavy,
        }}
      >
        {cue.ml}
      </div>
    </div>
  );
};

// ---------- segments ----------
const PresenterFrame: React.FC<{ seg: Extract<Segment, { kind: "talk" }> }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, seg.dur], [1.0, 1.03]);
  const vol = (fr: number) => interpolate(fr, [0, 4, seg.dur - 5, seg.dur], [0, 1, 1, 0], clamp);
  return (
    <>
      {/* blurred ambient background from the same shot */}
      <AbsoluteFill style={{ transform: "scale(1.25)", filter: "blur(38px) brightness(.55) saturate(1.2)" }}>
        <OffthreadVideo muted src={staticFile(seg.clip)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(10,26,79,.55) 0%, rgba(10,26,79,.25) 40%, rgba(10,26,79,.35) 100%)" }}
      />
      {/* framed presenter */}
      <div
        style={{
          position: "absolute",
          left: (1080 - FRAME_W) / 2,
          top: FRAME_TOP,
          width: FRAME_W,
          height: FRAME_H + 40,
          borderRadius: "38px 38px 0 0",
          overflow: "hidden",
          boxShadow: "0 -6px 40px rgba(0,0,0,.45)",
          border: "2px solid rgba(255,255,255,.18)",
        }}
      >
        <div style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${zoom})`, transformOrigin: "50% 38%" }}>
          <OffthreadVideo
            src={staticFile(seg.clip)}
            volume={vol}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        {/* gentle vignette for depth */}
        <AbsoluteFill
          style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)" }}
        />
      </div>
      {/* top shade where graphics sit (ceiling area only) + soft bottom shade for captions */}
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(6,14,45,.55) 0%, rgba(6,14,45,.2) 28%, rgba(6,14,45,0) 38%)" }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 14%)" }} />
    </>
  );
};

const Talk: React.FC<{ seg: Extract<Segment, { kind: "talk" }> }> = ({ seg }) => {
  const card = cardFor(seg);
  const isOutro = seg.id === "outro";
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <PresenterFrame seg={seg} />
      {isOutro ? (
        <Sequence from={6} durationInFrames={68} layout="none">
          <BrollCutaway />
        </Sequence>
      ) : null}
      <TopBar />
      {card ? <InfoStack card={card} /> : null}
      <Captions cues={seg.cues} />
    </AbsoluteFill>
  );
};


const BrollCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 6, 60, 68], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 68], [1.08, 1.18])})` }}>
        <OffthreadVideo
          muted
          src={staticFile("g/20261202_162500.mp4")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 1010,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: C.red,
            color: "white",
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 40,
            letterSpacing: 3,
            padding: "14px 30px",
            borderRadius: 14,
            transform: `translateY(${interpolate(frame, [4, 16], [30, 0], clamp)}px)`,
            opacity: interpolate(frame, [4, 14], [0, 1], clamp),
          }}
        >
          PLACEMENT SUCCESS STORIES
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
    const logoSp = spring({ frame: frame - 2, fps, config: { damping: 14 } });
  const subSp = spring({ frame: frame - 34, fps, config: { damping: 16 } });
  const tagSp = spring({ frame: frame - 48, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, dur], [1.15, 1.0])})` }}>
        <OffthreadVideo
          muted
          playbackRate={0.68}
          src={staticFile("g/20261202_162444.mp4")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(0deg, rgba(10,26,79,.97) 0%, rgba(10,26,79,.85) 38%, rgba(10,26,79,0) 62%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${logoSp})`,
          opacity: logoSp,
        }}
      >
        <div style={{ background: C.navy, borderRadius: 28, padding: "14px 30px", boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>
          <Img src={staticFile("gtec_logo.png")} style={{ height: 120 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1080 }}>
        <div
          style={{
            display: "inline-block",
            background: C.red,
            color: "white",
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: 6,
            padding: "10px 22px",
            borderRadius: 10,
            opacity: interpolate(frame, [6, 14], [0, 1], clamp),
            transform: `translateX(${interpolate(frame, [6, 16], [-60, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px)`,
          }}
        >
          G-TEC PLACEMENT CELL
        </div>
        <div style={{ marginTop: 20 }}>
          {["JOB", "VACANCIES"].map((w, wi) => (
            <div key={wi} style={{ display: "flex", whiteSpace: "nowrap" }}>
              {w.split("").map((ch, ci) => {
                const i = wi * 4 + ci;
                const s = spring({ frame: frame - 10 - i * 1.6, fps, config: { damping: 12, mass: 0.6 } });
                return (
                  <span
                    key={ci}
                    style={{
                      fontFamily: MONT,
                      fontWeight: 900,
                      fontSize: wi === 0 ? 150 : 132,
                      lineHeight: 1.02,
                      color: wi === 0 ? C.gold : "white",
                      display: "inline-block",
                      transform: `translateY(${interpolate(s, [0, 1], [80, 0])}px)`,
                      opacity: s,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 54,
            color: C.gold,
            opacity: subSp,
            transform: `translateY(${interpolate(subSp, [0, 1], [30, 0])}px)`,
          }}
        >
          6 Companies Hiring Now
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: MONT,
            fontWeight: 600,
            fontSize: 36,
            color: "white",
            opacity: tagSp,
            letterSpacing: 1,
          }}
        >
          Freshers & Experienced Candidates
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EndScreen: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSp = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  const h1 = spring({ frame: frame - 14, fps, config: { damping: 16 } });
  const h2 = spring({ frame: frame - 22, fps, config: { damping: 16 } });
  const num = spring({ frame: frame - 34, fps, config: { damping: 11, mass: 0.8 } });
  const foot = spring({ frame: frame - 52, fps, config: { damping: 18 } });
  const pulse = frame > 50 ? (Math.sin((frame - 50) / 7) + 1) / 2 : 0;
  const ring = ((frame - 45) % 40) / 40;
  const digits = PHONE_DISPLAY.split("");
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% ${interpolate(frame, [0, dur], [30, 45])}%, ${C.navy2} 0%, ${C.navy} 60%, #050C2A 100%)`,
        alignItems: "center",
      }}
    >
      {/* moving brand stripes */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 1600,
            height: 26 + i * 14,
            background: i === 1 ? "rgba(255,255,255,.06)" : "rgba(227,20,27,.55)",
            transform: `rotate(-24deg) translateX(${interpolate(frame, [0, dur], [-300 + i * 200, 200 + i * 100])}px)`,
            top: 300 + i * 70,
            left: -260,
          }}
        />
      ))}
      {[0, 1].map((i) => (
        <div
          key={`b${i}`}
          style={{
            position: "absolute",
            width: 1600,
            height: 30 + i * 18,
            background: i === 0 ? "rgba(227,20,27,.5)" : "rgba(255,255,255,.05)",
            transform: `rotate(-24deg) translateX(${interpolate(frame, [0, dur], [200, -200])}px)`,
            top: 1650 + i * 70,
            left: -260,
          }}
        />
      ))}
      <div style={{ marginTop: 300, transform: `scale(${logoSp})`, opacity: logoSp }}>
        <Img src={staticFile("gtec_logo.png")} style={{ height: 300 }} />
      </div>
      <div
        style={{
          marginTop: 90,
          fontFamily: MONT,
          fontWeight: 900,
          fontSize: 116,
          color: "white",
          opacity: h1,
          transform: `translateY(${interpolate(h1, [0, 1], [40, 0])}px)`,
        }}
      >
        Interested?
      </div>
      <div
        style={{
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 66,
          color: C.gold,
          opacity: h2,
          transform: `translateY(${interpolate(h2, [0, 1], [40, 0])}px)`,
        }}
      >
        Contact Us Today!
      </div>
      <div style={{ position: "relative", marginTop: 100 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 40,
            border: `6px solid ${C.red}`,
            transform: `scale(${1 + ring * 0.14})`,
            opacity: frame > 45 ? 1 - ring : 0,
          }}
        />
        <div
          style={{
            background: "white",
            borderRadius: 40,
            padding: "34px 50px",
            display: "flex",
            alignItems: "center",
            gap: 30,
            transform: `scale(${interpolate(num, [0, 1], [0.6, 1]) * (1 + pulse * 0.025)})`,
            opacity: num,
            boxShadow: `0 20px 60px rgba(227,20,27,${0.35 + pulse * 0.25})`,
          }}
        >
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 999,
              background: C.red,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${Math.sin(frame / 3) * (frame > 40 && frame < 70 ? 12 : 0)}deg)`,
            }}
          >
            <Ico name="phone" size={70} color="white" />
          </div>
          <div style={{ display: "flex" }}>
            {digits.map((d, i) => {
              const s = spring({ frame: frame - 38 - i * 1.5, fps, config: { damping: 14 } });
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: MONT,
                    fontWeight: 900,
                    fontSize: 96,
                    color: C.navy,
                    whiteSpace: "pre",
                    display: "inline-block",
                    opacity: s,
                    transform: `translateY(${interpolate(s, [0, 1], [30, 0])}px)`,
                  }}
                >
                  {d}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <div
        style={{
          marginTop: 44,
          fontFamily: MONT,
          fontWeight: 700,
          fontSize: 40,
          color: "white",
          opacity: num,
        }}
      >
        Send your CV to this number
      </div>
      <div
        style={{
          marginTop: 18,
          padding: "0 70px",
          textAlign: "center",
          fontFamily: MAL,
          fontWeight: 600,
          fontSize: 40,
          color: C.gold,
          opacity: num,
        }}
      >
        താൽപ്പര്യമുള്ളവർ ഈ നമ്പറിലേക്ക് സിവി അയക്കുക
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 150,
          textAlign: "center",
          opacity: foot,
          transform: `translateY(${interpolate(foot, [0, 1], [30, 0])}px)`,
        }}
      >
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: "white", letterSpacing: 3 }}>
          G-TEC PERUMBAVOOR · PLACEMENT CELL
        </div>
        <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 34, color: C.gold, marginTop: 12, fontStyle: "italic" }}>
          Here Education Meets Employment
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- transitions ----------
const WIPE = 22;
const Wipe: React.FC<{ label?: string }> = ({ label }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, WIPE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pr = interpolate(frame, [0, WIPE - 3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const x = (q: number) => interpolate(q, [0, 0.5, 1], [-170, 0, 170]);
  const lo = interpolate(frame, [7, 10, 13, 16], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: -300,
          bottom: -300,
          left: "-30%",
          width: "160%",
          background: C.red,
          transform: `translateX(${x(Math.min(1, pr + 0.06))}%) skewX(-14deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -300,
          bottom: -300,
          left: "-30%",
          width: "160%",
          background: C.navy,
          transform: `translateX(${x(p)}%) skewX(-14deg)`,
        }}
      />
      {label ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: lo }}>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 110, color: "white", letterSpacing: 6 }}>
            {label}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- music ----------
const musicVolume = (fr: number) => {
  const hookEnd = STARTS[1];
  const endStart = STARTS[SEGMENTS.length - 1];
  const base = interpolate(
    fr,
    [0, 8, hookEnd - 6, hookEnd + 10, endStart - 12, endStart + 6],
    [0, 0.5, 0.5, 0.075, 0.075, 0.5],
    clamp,
  );
  const out = interpolate(fr, [TOTAL_FRAMES - 45, TOTAL_FRAMES], [1, 0], clamp);
  return base * out;
};

// ---------- main ----------
export const Recruit: React.FC = () => {
  const sfx: { at: number; src: string; vol: number }[] = [];
  const wipes: { at: number; label?: string }[] = [];
  SEGMENTS.forEach((seg, i) => {
    const st = STARTS[i];
    if (i > 0) {
      let label: string | undefined;
      if (seg.kind === "talk" && seg.vacancy) label = `VACANCY ${String(seg.vacancy.no).padStart(2, "0")}`;
      wipes.push({ at: st, label });
      sfx.push({ at: st - Math.round(WIPE / 2) - 2, src: "sfx/whoosh.wav", vol: 0.45 });
    }
    if (seg.kind === "talk") {
      const card = cardFor(seg);
      if (card) {
        sfx.push({ at: st + 6, src: "sfx/pop.wav", vol: 0.18 });
        if (card.role) sfx.push({ at: st + f(card.role.t), src: "sfx/pop.wav", vol: 0.2 });
        card.rows.forEach((r) => {
          sfx.push({ at: st + f(r.t), src: r.highlight ? "sfx/chime.wav" : "sfx/tick.wav", vol: r.highlight ? 0.25 : 0.35 });
        });
      }
    }
    if (seg.kind === "hook") {
      sfx.push({ at: st + 10, src: "sfx/impact.wav", vol: 0.55 });
    }
    if (seg.kind === "end") {
      sfx.push({ at: st + 34, src: "sfx/impact.wav", vol: 0.5 });
      sfx.push({ at: st + 40, src: "sfx/chime.wav", vol: 0.35 });
    }
  });

  return (
    <AbsoluteFill style={{ background: C.navy }}>
      {SEGMENTS.map((seg, i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={seg.dur} name={seg.kind === "talk" ? seg.id : seg.kind}>
          {seg.kind === "hook" ? <Hook dur={seg.dur} /> : null}
          {seg.kind === "talk" ? <Talk seg={seg} /> : null}
          {seg.kind === "end" ? <EndScreen dur={seg.dur} /> : null}
        </Sequence>
      ))}
      {wipes.map((w, i) => (
        <Sequence key={`w${i}`} from={w.at - Math.round(WIPE / 2)} durationInFrames={WIPE} name="wipe">
          <Wipe label={w.label} />
        </Sequence>
      ))}
      <Audio src={staticFile("music.mp3")} volume={musicVolume} />
      {sfx.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, s.at)} durationInFrames={60} name="sfx" layout="none">
          <Audio src={staticFile(s.src)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
