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
import { DISPLAY, MAL, UI } from "./fonts";
import {
  C,
  Cue,
  FPS,
  Icon,
  PHONE_DISPLAY,
  RETIME,
  Row,
  SEGMENTS,
  Segment,
  TOTAL_FRAMES,
  TOTAL_VACANCIES,
} from "./data";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (s: number) => Math.round(s * FPS);
type Talk = Extract<Segment, { kind: "talk" }>;

// ---------- palette ----------
const P = {
  navy: "#07123A",
  royal: "#1A3BB8",
  electric: "#4D8BFF",
  red1: "#FF3B3B",
  red2: "#C4000F",
  gold1: "#FFD54A",
  gold2: "#FF9F1C",
};
const RED_GRAD = `linear-gradient(135deg, ${P.red1}, ${P.red2})`;
const GOLD_GRAD = `linear-gradient(90deg, ${P.gold1}, ${P.gold2})`;
const GLASS: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(7,18,58,.66), rgba(26,59,184,.34))",
  backdropFilter: "blur(20px) saturate(150%)",
  WebkitBackdropFilter: "blur(20px) saturate(150%)",
  border: "1.5px solid rgba(255,255,255,.2)",
  boxShadow: "0 14px 40px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.18)",
};
const SHADOW = "0 2px 12px rgba(0,0,0,.55)";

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
      tag: "VACANCY",
      tagNo: v.no,
      title: v.company,
      initials: v.initials,
      logo: v.logo,
      role: v.role,
      rows: v.rows,
    };
  }
  const r = (t: number) => RETIME(seg, t);
  if (seg.id === "intro")
    return {
      tag: "G-TEC PLACEMENT CELL",
      title: "Today's Job Vacancies",
      role: { t: r(2.7), text: "6 Companies Hiring" },
      rows: [
        { t: r(5.2), icon: "cap", label: "Open to", value: "Freshers" },
        { t: r(7.6), icon: "star", label: "Open to", value: "Experienced Candidates" },
      ],
    };
  if (seg.id === "outro")
    return {
      tag: "G-TEC PERUMBAVOOR",
      title: "Available only through G-TEC Perumbavoor",
      role: { t: r(4.6), text: "Completely Free of Cost" },
      rows: [],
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

// ---------- presenter frame geometry ----------
const FRAME_SCALE = 0.9;
const FRAME_W = 1080 * FRAME_SCALE;
const FRAME_H = 1920 * FRAME_SCALE;
const FRAME_TOP = 1920 - FRAME_H;

// ---------- top bar ----------
const TopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10], [0, 1], clamp);
  const ring = (frame % 45) / 45;
  return (
    <div
      style={{
        position: "absolute",
        top: 32,
        left: 40,
        right: 40,
        height: 92,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: o,
      }}
    >
      <div style={{ ...GLASS, borderRadius: 22, padding: "8px 20px", display: "flex", alignItems: "center" }}>
        <Img src={staticFile("gtec_logo.png")} style={{ height: 66 }} />
      </div>
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 999,
            border: `3px solid ${P.red1}`,
            transform: `scale(${1 + ring * 0.25})`,
            opacity: 0.8 * (1 - ring),
          }}
        />
        <div
          style={{
            background: RED_GRAD,
            color: "white",
            borderRadius: 999,
            padding: "8px 26px 8px 10px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: DISPLAY,
            fontSize: 46,
            letterSpacing: 2,
            boxShadow: "0 8px 26px rgba(196,0,15,.45), inset 0 1px 0 rgba(255,255,255,.35)",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 999,
              width: 50,
              height: 50,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ico name="phone" size={28} color={P.red2} />
          </div>
          <span style={{ paddingTop: 4 }}>{PHONE_DISPLAY}</span>
        </div>
      </div>
    </div>
  );
};

// ---------- header with block reveal ----------
const BlockReveal: React.FC<{ delay: number; children: React.ReactNode; color?: string }> = ({
  delay,
  children,
  color = P.red1,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  // block grows 0->100% then shrinks from left 0->100%
  const grow = Math.min(1, p * 2);
  const shrink = Math.max(0, p * 2 - 1);
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div style={{ opacity: shrink > 0 ? 1 : 0 }}>{children}</div>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${shrink * 100}%`,
          width: `${(grow - shrink) * 100}%`,
          background: color,
        }}
      />
    </div>
  );
};

const Progress: React.FC<{ active: number }> = ({ active }) => (
  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
    {Array.from({ length: TOTAL_VACANCIES }).map((_, i) => (
      <div
        key={i}
        style={{
          width: i + 1 === active ? 44 : 22,
          height: 8,
          borderRadius: 4,
          background: i + 1 < active ? "rgba(255,255,255,.75)" : i + 1 === active ? GOLD_GRAD : "rgba(255,255,255,.25)",
        }}
      />
    ))}
  </div>
);

const HeaderCard: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 4, fps, config: { damping: 16, mass: 0.7 } });
  const roleSp = card.role ? spring({ frame: frame - f(card.role.t), fps, config: { damping: 13 } }) : 0;
  const long = card.title.length > 24;
  const numSp = spring({ frame: frame - 8, fps, config: { damping: 18 } });
  return (
    <div
      style={{
        ...GLASS,
        position: "relative",
        borderRadius: 28,
        padding: "18px 28px 22px 30px",
        transform: `translateY(${interpolate(sp, [0, 1], [-50, 0])}px)`,
        opacity: sp,
        overflow: "hidden",
      }}
    >
      {/* gradient top line */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: `linear-gradient(90deg, ${P.red1}, ${P.gold1}, ${P.electric})` }} />
      {/* giant outlined index number */}
      {card.tagNo ? (
        <div
          style={{
            position: "absolute",
            right: 18,
            top: -26,
            fontFamily: DISPLAY,
            fontSize: 250,
            lineHeight: 1,
            color: "transparent",
            WebkitTextStroke: "2.5px rgba(255,255,255,.17)",
            transform: `translateX(${interpolate(numSp, [0, 1], [80, 0])}px)`,
            opacity: numSp,
          }}
        >
          {String(card.tagNo).padStart(2, "0")}
        </div>
      ) : null}
      {/* shine */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 180,
          left: interpolate(frame, [14, 44], [-240, 1150], clamp),
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,.18), transparent)",
          transform: "skewX(-20deg)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            background: RED_GRAD,
            color: "white",
            fontFamily: DISPLAY,
            fontSize: 34,
            letterSpacing: 5,
            padding: "4px 16px 0",
            borderRadius: 8,
            boxShadow: "0 6px 16px rgba(196,0,15,.4)",
          }}
        >
          {card.tag}
          {card.tagNo ? ` ${String(card.tagNo).padStart(2, "0")}/${String(TOTAL_VACANCIES).padStart(2, "0")}` : ""}
        </div>
        {card.tagNo ? <Progress active={card.tagNo} /> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 16, position: "relative" }}>
        {card.logo ? (
          <BlockReveal delay={10}>
            <div style={{ background: "rgba(5,7,13,.9)", borderRadius: 16, padding: "4px 12px" }}>
              <Img src={staticFile(card.logo)} style={{ height: 92 }} />
            </div>
          </BlockReveal>
        ) : (
          <>
            {card.initials ? (
              <div
                style={{
                  minWidth: 86,
                  height: 86,
                  borderRadius: 24,
                  background: GOLD_GRAD,
                  color: P.navy,
                  fontFamily: DISPLAY,
                  fontSize: card.initials.length > 1 ? 46 : 56,
                  paddingTop: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `rotate(${interpolate(sp, [0, 1], [-25, 0])}deg) scale(${sp})`,
                  boxShadow: "0 8px 22px rgba(255,159,28,.35)",
                }}
              >
                {card.initials}
              </div>
            ) : null}
            <BlockReveal delay={10}>
              <div
                style={{
                  fontFamily: UI,
                  fontWeight: 800,
                  fontSize: long ? 44 : 54,
                  lineHeight: 1.1,
                  color: "white",
                  textShadow: SHADOW,
                  maxWidth: card.initials ? 760 : 900,
                }}
              >
                {card.title}
              </div>
            </BlockReveal>
          </>
        )}
      </div>
      {card.role && roleSp > 0.001 ? (
        <div
          style={{
            marginTop: 14,
            display: "inline-flex",
            position: "relative",
            overflow: "hidden",
            background: GOLD_GRAD,
            borderRadius: 12,
            padding: "6px 18px",
            transform: `scale(${interpolate(roleSp, [0, 1], [0.6, 1])})`,
            transformOrigin: "left center",
            opacity: roleSp,
            boxShadow: "0 8px 22px rgba(255,159,28,.35)",
          }}
        >
          <div
            style={{
              fontFamily: UI,
              fontWeight: 800,
              fontSize: card.role.text.length > 28 ? 28 : 36,
              color: P.navy,
              lineHeight: 1.2,
            }}
          >
            {card.role.text}
          </div>
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: 70,
              left: interpolate(frame - f(card.role.t), [6, 26], [-100, 900], clamp),
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,.65), transparent)",
              transform: "skewX(-20deg)",
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

const DetailCell: React.FC<{ row: Row }> = ({ row }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - f(row.t);
  const sp = spring({ frame: local, fps, config: { damping: 14, mass: 0.6 } });
  const subSp = row.sub !== undefined ? spring({ frame: frame - f(row.subT ?? row.t), fps, config: { damping: 16 } }) : 0;
  if (sp <= 0.001) return null;
  const hl = row.highlight;
  const glow = interpolate(local, [0, 8, 30], [0, 1, 0.25], clamp);
  return (
    <div
      style={{
        ...GLASS,
        background: hl ? "linear-gradient(135deg, rgba(255,59,59,.78), rgba(196,0,15,.6))" : GLASS.background,
        border: `1.5px solid ${hl ? "rgba(255,255,255,.45)" : `rgba(255,213,74,${0.2 + glow * 0.6})`}`,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 14px",
        borderRadius: 20,
        opacity: sp,
        filter: `blur(${interpolate(sp, [0, 1], [8, 0])}px)`,
        transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px) scale(${interpolate(sp, [0, 1], [0.9, 1])})`,
      }}
    >
      <div
        style={{
          width: 54,
          height: 54,
          minWidth: 54,
          borderRadius: 16,
          background: hl ? "white" : RED_GRAD,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: hl ? "none" : `0 0 ${10 + glow * 18}px rgba(255,59,59,${0.35 + glow * 0.4})`,
          transform: `rotate(${interpolate(sp, [0, 1], [-120, 0])}deg)`,
        }}
      >
        <Ico name={row.icon} size={30} color={hl ? P.red2 : "white"} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 23, letterSpacing: 3, color: hl ? "rgba(255,255,255,.9)" : P.gold1, lineHeight: 1 }}>
          {row.label}
        </div>
        <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 27, color: "white", lineHeight: 1.15, textShadow: SHADOW, marginTop: 2 }}>
          {row.value}
        </div>
        {row.sub && subSp > 0.001 ? (
          <div
            style={{
              fontFamily: UI,
              fontWeight: 600,
              fontSize: 19,
              lineHeight: 1.25,
              color: "rgba(255,255,255,.85)",
              marginTop: 3,
              opacity: subSp,
              transform: `translateX(${interpolate(subSp, [0, 1], [-14, 0])}px)`,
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
  <div style={{ position: "absolute", top: 140, left: 40, right: 40, display: "flex", flexDirection: "column", gap: 12 }}>
    <HeaderCard card={card} />
    {card.rows.length ? (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {card.rows.map((r, i) => (
          <DetailCell key={i} row={r} />
        ))}
      </div>
    ) : null}
  </div>
);

// ---------- kinetic captions ----------
const KEYWORDS = new Set(
  [
    "honda", "showroom", "hitech", "autocare", "megha", "group", "companies", "infopark", "sineway", "solar",
    "premium", "techno", "lab", "institute", "perumbavoor", "perumbavoor.", "iringole", "arackappady", "kalady",
    "ai", "ml", "tally", "accounts", "accounting", "office", "staff", "sales", "executive", "manager", "freshers",
    "experienced", "free", "cv", "g-tec", "work-from-home", "6", "1", "one", "two", "software", "administration",
    "male", "female", "vacancies", "first", "second", "third", "fourth", "fifth", "last",
  ].map((w) => w.toLowerCase()),
);
const clean = (w: string) => w.toLowerCase().replace(/[.,:!?']/g, "").replace(/s$/, "");
const isKey = (w: string) => KEYWORDS.has(w.toLowerCase().replace(/[.,:!?]/g, "")) || KEYWORDS.has(clean(w));

type Chunk = { s: number; e: number; words: string[] };
const chunkCue = (c: Cue): Chunk[] => {
  const words = c.en.split(" ");
  const groups: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    const len = [...cur, w].join(" ").length;
    if (cur.length && (len > 17 || cur.length >= 4)) {
      groups.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) groups.push(cur);
  // avoid a lonely last word
  if (groups.length > 1 && groups[groups.length - 1].length === 1 && groups[groups.length - 1][0].length < 7) {
    groups[groups.length - 2].push(groups.pop()![0]);
  }
  const total = groups.reduce((n, g) => n + g.join(" ").length + 4, 0);
  let t = c.s;
  return groups.map((g) => {
    const d = ((g.join(" ").length + 4) / total) * (c.e - c.s);
    const ch = { s: t, e: t + d, words: g };
    t += d;
    return ch;
  });
};

const Captions: React.FC<{ cues: Cue[]; lift?: number }> = ({ cues, lift = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const cue = cues.find((c) => t >= c.s && t < c.e);
  if (!cue) return null;
  const ch = chunkCue(cue).find((k) => t >= k.s && t < k.e);
  if (!ch) return null;
  const local = frame - f(ch.s);
  const sp = spring({ frame: local, fps, config: { damping: 11, mass: 0.45, stiffness: 180 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        bottom: 70 + lift,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: UI,
          fontWeight: 900,
          fontSize: 66,
          lineHeight: 1.12,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          color: "white",
          paintOrder: "stroke fill",
          WebkitTextStroke: "11px #05081a",
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,.55))",
          opacity: interpolate(sp, [0, 0.35], [0, 1], clamp),
          transform: `scale(${interpolate(sp, [0, 1], [0.78, 1])}) rotate(${interpolate(sp, [0, 1], [-3, 0])}deg)`,
          maxWidth: 1000,
        }}
      >
        {ch.words.map((w, i) => (
          <span key={i} style={{ color: isKey(w) ? P.gold1 : "white" }}>
            {w}
            {i < ch.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- bottom CTA (outro: "number shown below") ----------
const BottomCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 13 } });
  const ring = ((frame + 10) % 36) / 36;
  const shake = frame < 30 ? Math.sin(frame * 1.6) * 10 * (1 - frame / 30) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        bottom: 26,
        transform: `translateY(${interpolate(sp, [0, 1], [220, 0])}px)`,
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, rgba(255,59,59,.88), rgba(196,0,15,.82))",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "2px solid rgba(255,255,255,.45)",
          borderRadius: 30,
          padding: "16px 26px",
          display: "flex",
          alignItems: "center",
          gap: 24,
          boxShadow: "0 18px 50px rgba(196,0,15,.5)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 140,
            left: interpolate(frame % 75, [0, 40], [-200, 1200], clamp),
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent)",
            transform: "skewX(-20deg)",
          }}
        />
        <div style={{ position: "relative", width: 104, height: 104, minWidth: 104 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 999,
              border: "4px solid white",
              transform: `scale(${1 + ring * 0.45})`,
              opacity: 1 - ring,
            }}
          />
          <div
            style={{
              width: 104,
              height: 104,
              borderRadius: 999,
              background: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${shake}deg)`,
            }}
          >
            <Ico name="phone" size={58} color={P.red2} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, color: P.gold1, lineHeight: 1 }}>
            <span style={{ fontFamily: DISPLAY, fontSize: 38, letterSpacing: 5 }}>SEND YOUR CV</span>
          </div>
          <div style={{ fontFamily: DISPLAY, fontSize: 112, color: "white", lineHeight: 0.95, letterSpacing: 4, textShadow: SHADOW }}>
            {PHONE_DISPLAY}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- presenter ----------
const zoomAt = (seg: Talk, t: number) => {
  // punch-in on every jump cut and on alternate caption changes (keeps pace lively, hides cuts)
  const marks = [...(seg.cuts ?? []), ...seg.cues.filter((_, i) => i > 0 && i % 2 === 0).map((c) => c.s)]
    .sort((a, b) => a - b)
    .filter((m, i, arr) => i === 0 || m - arr[i - 1] > 1.0);
  const n = marks.filter((m) => m <= t).length;
  return n % 2 === 1 ? 1.09 : 1.0;
};

const PresenterFrame: React.FC<{ seg: Talk }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const zoom = zoomAt(seg, t) * interpolate(frame, [0, seg.dur], [1.0, 1.025]);
  const vol = (fr: number) => interpolate(fr, [0, 3, seg.dur - 4, seg.dur], [0, 1, 1, 0], clamp);
  const rot = frame * 1.2;
  return (
    <>
      <AbsoluteFill style={{ transform: "scale(1.25)", filter: "blur(40px) brightness(.5) saturate(1.3)" }}>
        <OffthreadVideo muted src={staticFile(seg.clip)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${20 + Math.sin(frame / 40) * 10}% 15%, rgba(255,59,59,.35), transparent 45%), radial-gradient(circle at ${80 + Math.cos(frame / 50) * 10}% 30%, rgba(77,139,255,.35), transparent 50%), linear-gradient(180deg, rgba(7,18,58,.6), rgba(7,18,58,.35))`,
        }}
      />
      {/* animated gradient border glow */}
      <div
        style={{
          position: "absolute",
          left: (1080 - FRAME_W) / 2 - 4,
          top: FRAME_TOP - 4,
          width: FRAME_W + 8,
          height: FRAME_H + 60,
          borderRadius: "42px 42px 0 0",
          background: `conic-gradient(from ${rot}deg, ${P.red1}, ${P.gold1}, ${P.electric}, ${P.red1})`,
          filter: "blur(2px)",
          opacity: 0.9,
        }}
      />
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
          background: "black",
        }}
      >
        <div style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
          <OffthreadVideo src={staticFile(seg.clip)} volume={vol} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)" }} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,35,.55) 0%, rgba(4,10,35,.18) 28%, rgba(4,10,35,0) 38%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 16%)" }} />
    </>
  );
};

const TalkSeg: React.FC<{ seg: Talk }> = ({ seg }) => {
  const card = cardFor(seg);
  const isOutro = seg.id === "outro";
  const ctaFrom = isOutro ? f(seg.cues[seg.cues.length - 1].s) : 0;
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: P.navy }}>
      <PresenterFrame seg={seg} />
      {isOutro ? (
        <Sequence from={6} durationInFrames={66} layout="none">
          <BrollCutaway />
        </Sequence>
      ) : null}
      <TopBar />
      {card ? <InfoStack card={card} /> : null}
      {isOutro && frame >= ctaFrom ? (
        <Sequence from={ctaFrom} layout="none">
          <BottomCTA />
        </Sequence>
      ) : null}
      <Captions cues={seg.cues} lift={isOutro && frame >= ctaFrom ? 200 : 0} />
    </AbsoluteFill>
  );
};

const BrollCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 6, 58, 66], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 66], [1.08, 1.2])})` }}>
        <OffthreadVideo muted src={staticFile("g/20261202_162500.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <BlockReveal delay={4}>
          <div style={{ background: RED_GRAD, color: "white", fontFamily: DISPLAY, fontSize: 64, letterSpacing: 5, padding: "8px 30px 2px" }}>
            PLACEMENT SUCCESS STORIES
          </div>
        </BlockReveal>
      </div>
    </AbsoluteFill>
  );
};

// ---------- hook ----------
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSp = spring({ frame: frame - 2, fps, config: { damping: 14 } });
  const pill = spring({ frame: frame - 26, fps, config: { damping: 13 } });
  const sub = spring({ frame: frame - 36, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: P.navy }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, dur], [1.18, 1.0])})` }}>
        <OffthreadVideo muted playbackRate={0.75} src={staticFile("g/20261202_162444.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(7,18,58,.98) 0%, rgba(7,18,58,.85) 40%, rgba(7,18,58,0) 64%)" }} />
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${logoSp})`, opacity: logoSp }}>
        <div style={{ ...GLASS, borderRadius: 28, padding: "14px 30px" }}>
          <Img src={staticFile("gtec_logo.png")} style={{ height: 120 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1040 }}>
        <BlockReveal delay={4}>
          <div style={{ background: RED_GRAD, color: "white", fontFamily: DISPLAY, fontSize: 44, letterSpacing: 8, padding: "6px 22px 0" }}>
            G-TEC PLACEMENT CELL
          </div>
        </BlockReveal>
        {["JOB", "VACANCIES"].map((w, wi) => (
          <div key={wi} style={{ position: "relative", height: wi === 0 ? 210 : 200, marginTop: wi === 0 ? 10 : -20 }}>
            {/* outlined echo */}
            <div
              style={{
                position: "absolute",
                left: interpolate(frame, [8, dur], [14, 30]),
                top: 8,
                fontFamily: DISPLAY,
                fontSize: wi === 0 ? 240 : 210,
                lineHeight: 1,
                color: "transparent",
                WebkitTextStroke: "2px rgba(255,213,74,.45)",
                opacity: interpolate(frame, [14 + wi * 5, 22 + wi * 5], [0, 1], clamp),
              }}
            >
              {w}
            </div>
            <div style={{ position: "absolute", left: 0, top: 0, display: "flex" }}>
              {w.split("").map((ch, ci) => {
                const s = spring({ frame: frame - 8 - (wi * 3 + ci) * 1.5, fps, config: { damping: 11, mass: 0.6 } });
                return (
                  <span
                    key={ci}
                    style={{
                      fontFamily: DISPLAY,
                      fontSize: wi === 0 ? 240 : 210,
                      lineHeight: 1,
                      display: "inline-block",
                      background: wi === 0 ? GOLD_GRAD : "linear-gradient(180deg,#fff,#cfd8ff)",
                      WebkitBackgroundClip: "text",
                      color: "transparent",
                      transform: `translateY(${interpolate(s, [0, 1], [120, 0])}px) scaleY(${interpolate(s, [0, 1], [1.4, 1])})`,
                      opacity: s,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
        <div
          style={{
            display: "inline-block",
            marginTop: 20,
            background: "white",
            color: P.navy,
            fontFamily: UI,
            fontWeight: 800,
            fontSize: 46,
            padding: "8px 26px",
            borderRadius: 14,
            transform: `scale(${pill})`,
            transformOrigin: "left center",
          }}
        >
          6 Companies Hiring Now
        </div>
        <div style={{ marginTop: 18, fontFamily: UI, fontWeight: 600, fontSize: 36, color: "white", opacity: sub, letterSpacing: 1 }}>
          Freshers & Experienced Candidates
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- end screen ----------
const EndScreen: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSp = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  const h2 = spring({ frame: frame - 22, fps, config: { damping: 16 } });
  const num = spring({ frame: frame - 32, fps, config: { damping: 11, mass: 0.8 } });
  const foot = spring({ frame: frame - 50, fps, config: { damping: 18 } });
  const pulse = frame > 50 ? (Math.sin((frame - 50) / 7) + 1) / 2 : 0;
  const ring = ((frame - 45 + 400) % 40) / 40;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% ${interpolate(frame, [0, dur], [30, 45])}%, #1B2F8F 0%, ${P.navy} 60%, #030820 100%)`,
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${15 + Math.sin(frame / 25) * 8}% 20%, rgba(255,59,59,.35), transparent 40%), radial-gradient(circle at ${85 + Math.cos(frame / 30) * 8}% 75%, rgba(77,139,255,.35), transparent 45%)`,
        }}
      />
      {/* moving diagonal lines */}
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 1800,
            height: i % 2 ? 6 : 22,
            background: i % 2 ? GOLD_GRAD : RED_GRAD,
            opacity: i % 2 ? 0.7 : 0.55,
            transform: `rotate(-24deg) translateX(${interpolate(frame, [0, dur], [-250 + i * 120, 250 - i * 60])}px)`,
            top: i < 2 ? 260 + i * 46 : 1640 + (i - 2) * 46,
            left: -360,
          }}
        />
      ))}
      <div style={{ marginTop: 280, transform: `scale(${logoSp})`, opacity: logoSp }}>
        <Img src={staticFile("gtec_logo.png")} style={{ height: 290 }} />
      </div>
      <div style={{ marginTop: 60, display: "flex" }}>
        {"INTERESTED?".split("").map((ch, i) => {
          const s = spring({ frame: frame - 12 - i * 1.4, fps, config: { damping: 12 } });
          return (
            <span
              key={i}
              style={{
                fontFamily: DISPLAY,
                fontSize: 190,
                lineHeight: 1,
                color: "white",
                display: "inline-block",
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [80, 0])}px)`,
                textShadow: "0 10px 40px rgba(0,0,0,.4)",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          fontFamily: UI,
          fontWeight: 800,
          fontSize: 62,
          background: GOLD_GRAD,
          WebkitBackgroundClip: "text",
          color: "transparent",
          opacity: h2,
          transform: `translateY(${interpolate(h2, [0, 1], [30, 0])}px)`,
        }}
      >
        Contact Us Today!
      </div>
      <div style={{ position: "relative", marginTop: 80 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 44,
            border: `6px solid ${P.red1}`,
            transform: `scale(${1 + ring * 0.14})`,
            opacity: frame > 45 ? 1 - ring : 0,
          }}
        />
        <div
          style={{
            padding: 5,
            borderRadius: 44,
            background: `conic-gradient(from ${frame * 3}deg, ${P.red1}, ${P.gold1}, ${P.electric}, ${P.red1})`,
            transform: `scale(${interpolate(num, [0, 1], [0.6, 1]) * (1 + pulse * 0.025)})`,
            opacity: num,
            boxShadow: `0 20px 60px rgba(255,59,59,${0.35 + pulse * 0.25})`,
          }}
        >
          <div style={{ background: "white", borderRadius: 40, padding: "26px 46px", display: "flex", alignItems: "center", gap: 28 }}>
            <div
              style={{
                width: 116,
                height: 116,
                borderRadius: 999,
                background: RED_GRAD,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `rotate(${frame > 36 && frame < 66 ? Math.sin(frame * 1.4) * 14 : 0}deg)`,
              }}
            >
              <Ico name="phone" size={66} color="white" />
            </div>
            <div style={{ display: "flex" }}>
              {PHONE_DISPLAY.split("").map((d, i) => {
                const s = spring({ frame: frame - 36 - i * 1.5, fps, config: { damping: 13 } });
                return (
                  <span
                    key={i}
                    style={{
                      fontFamily: DISPLAY,
                      fontSize: 140,
                      lineHeight: 1,
                      paddingTop: 10,
                      color: P.navy,
                      whiteSpace: "pre",
                      display: "inline-block",
                      opacity: s,
                      transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
                    }}
                  >
                    {d}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 44, fontFamily: UI, fontWeight: 700, fontSize: 40, color: "white", opacity: num }}>
        Send your CV to this number
      </div>
      <div style={{ marginTop: 12, padding: "0 70px", textAlign: "center", fontFamily: MAL, fontWeight: 700, fontSize: 42, color: P.gold1, opacity: num }}>
        താൽപ്പര്യമുള്ളവർ ഈ നമ്പറിലേക്ക് സിവി അയക്കുക
      </div>
      <div style={{ position: "absolute", bottom: 140, textAlign: "center", opacity: foot, transform: `translateY(${interpolate(foot, [0, 1], [30, 0])}px)` }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 52, color: "white", letterSpacing: 6 }}>G-TEC PERUMBAVOOR · PLACEMENT CELL</div>
        <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 32, color: P.gold1, marginTop: 6, fontStyle: "italic" }}>
          Here Education Meets Employment
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- transition stinger ----------
const WIPE = 20;
const Wipe: React.FC<{ no?: number }> = ({ no }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, WIPE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const x = (q: number) => interpolate(q, [0, 0.5, 1], [-170, 0, 170]);
  const band = (offset: number, color: string, w: string) => (
    <div
      style={{
        position: "absolute",
        top: -300,
        bottom: -300,
        left: "-30%",
        width: w,
        background: color,
        transform: `translateX(${x(Math.min(1, Math.max(0, p + offset)))}%) skewX(-16deg)`,
      }}
    />
  );
  const lo = interpolate(frame, [6, 9, 12, 15], [0, 1, 1, 0], clamp);
  const sc = interpolate(frame, [6, 15], [0.8, 1.15], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {band(0.12, P.gold1, "160%")}
      {band(0.07, P.red1, "160%")}
      {band(0, P.navy, "160%")}
      {no ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: lo, transform: `scale(${sc})` }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 70, letterSpacing: 20, color: P.gold1 }}>VACANCY</div>
          <div style={{ fontFamily: DISPLAY, fontSize: 330, lineHeight: 0.9, background: RED_GRAD, WebkitBackgroundClip: "text", color: "transparent" }}>
            {String(no).padStart(2, "0")}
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
  const base = interpolate(fr, [0, 6, hookEnd - 6, hookEnd + 10, endStart - 12, endStart + 6], [0, 0.55, 0.55, 0.085, 0.085, 0.55], clamp);
  return base * interpolate(fr, [TOTAL_FRAMES - 45, TOTAL_FRAMES], [1, 0], clamp);
};

// ---------- main ----------
export const Recruit: React.FC = () => {
  const sfx: { at: number; src: string; vol: number }[] = [];
  const wipes: { at: number; no?: number }[] = [];
  SEGMENTS.forEach((seg, i) => {
    const st = STARTS[i];
    if (i > 0) {
      wipes.push({ at: st, no: seg.kind === "talk" && seg.vacancy ? seg.vacancy.no : undefined });
      sfx.push({ at: st - Math.round(WIPE / 2) - 2, src: "sfx/whoosh.wav", vol: 0.45 });
    }
    if (seg.kind === "talk") {
      const card = cardFor(seg);
      if (card) {
        sfx.push({ at: st + 10, src: "sfx/whoosh.wav", vol: 0.18 });
        if (card.role) sfx.push({ at: st + f(card.role.t), src: "sfx/pop.wav", vol: 0.22 });
        card.rows.forEach((r) => sfx.push({ at: st + f(r.t), src: r.highlight ? "sfx/chime.wav" : "sfx/tick.wav", vol: r.highlight ? 0.25 : 0.35 }));
      }
      if (seg.id === "outro") {
        const ct = st + f(seg.cues[seg.cues.length - 1].s);
        sfx.push({ at: ct, src: "sfx/impact.wav", vol: 0.4 });
        sfx.push({ at: ct + 4, src: "sfx/chime.wav", vol: 0.3 });
      }
    }
    if (seg.kind === "hook") sfx.push({ at: st + 8, src: "sfx/impact.wav", vol: 0.55 });
    if (seg.kind === "end") {
      sfx.push({ at: st + 32, src: "sfx/impact.wav", vol: 0.5 });
      sfx.push({ at: st + 38, src: "sfx/chime.wav", vol: 0.35 });
    }
  });

  return (
    <AbsoluteFill style={{ background: P.navy }}>
      {SEGMENTS.map((seg, i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={seg.dur} name={seg.kind === "talk" ? seg.id : seg.kind}>
          {seg.kind === "hook" ? <Hook dur={seg.dur} /> : null}
          {seg.kind === "talk" ? <TalkSeg seg={seg} /> : null}
          {seg.kind === "end" ? <EndScreen dur={seg.dur} /> : null}
        </Sequence>
      ))}
      {wipes.map((w, i) => (
        <Sequence key={`w${i}`} from={w.at - Math.round(WIPE / 2)} durationInFrames={WIPE} name="wipe">
          <Wipe no={w.no} />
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

// keep palette export used elsewhere
export const PALETTE = { ...P, C };
