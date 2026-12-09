import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions, Cap, Watermark } from "./components";
import { FPS } from "./theme";

export type Grade = "anna" | "trainer" | "broll" | "none";
export type Enter = "cut" | "zoom" | "whip" | "up" | "flash";

export type Block =
  | {
      kind: "shot";
      src: string;
      from: number;
      dur: number;
      zoom?: [number, number];
      origin?: [number, number];
      grade?: Grade;
      enter?: Enter;
      exit?: "zoom" | "whip" | "none";
    }
  | { kind: "scene"; dur: number; node: React.ReactNode; enter?: Enter; exit?: "zoom" | "whip" | "none"; watermark?: boolean };

export type Voice = { src: string; from: number; at: number; dur: number; gain?: number };
export type Overlay = { at: number; dur: number; node: React.ReactNode };
export type Sfx = { at: number; file: "whoosh" | "impact" | "riser" | "ding" | "swoosh" | "pop"; vol?: number };

export type Edit = {
  blocks: Block[];
  voice: Voice[];
  overlays: Overlay[];
  caps: Cap[];
  sfx: Sfx[];
  music: { file: string; keys: [number, number][] };
  outroAt: number;
};

export const OUTRO_SEC = 7.55;
export const editDuration = (e: Edit) => Math.round((e.outroAt + OUTRO_SEC) * FPS);
const f = (sec: number) => Math.round(sec * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ------------------------------------------------------------------ */

const GRADES: Record<Grade, string> = {
  anna: "contrast(1.08) saturate(1.12) brightness(1.02)",
  trainer: "contrast(1.14) saturate(1.22) brightness(0.96)",
  broll: "contrast(1.1) saturate(1.18) brightness(0.98)",
  none: "none",
};

const Footage: React.FC<{ b: Extract<Block, { kind: "shot" }>; d: number }> = ({ b, d }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, d], [0, 1], cl);
  const [z0, z1] = b.zoom ?? [1.0, 1.08];
  const scale = interpolate(t, [0, 1], [z0, z1], { easing: Easing.inOut(Easing.quad) });
  const [ox, oy] = b.origin ?? [50, 40];
  const grade = b.grade ?? "broll";
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${ox}% ${oy}%` }}>
        <OffthreadVideo
          src={staticFile(`clips/${b.src}`)}
          trimBefore={f(b.from)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADES[grade] }}
        />
      </AbsoluteFill>
      {grade !== "none" && (
        <>
          {/* teal shadows / warm highlights */}
          <AbsoluteFill
            style={{
              background:
                grade === "trainer"
                  ? "linear-gradient(180deg, rgba(255,160,90,0.10) 0%, rgba(0,0,0,0) 50%, rgba(10,60,120,0.16) 100%)"
                  : "linear-gradient(180deg, rgba(255,180,100,0.10) 0%, rgba(0,0,0,0) 50%, rgba(20,70,120,0.12) 100%)",
              mixBlendMode: "soft-light",
            }}
          />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)" }} />
        </>
      )}
    </AbsoluteFill>
  );
};

/** Applies enter / exit motion to a block (zoom-through, whip-pan, slide-up). */
const Motion: React.FC<{ enter: Enter; exit: "zoom" | "whip" | "none"; d: number; children: React.ReactNode }> = ({
  enter,
  exit,
  d,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let tx = 0,
    ty = 0,
    sc = 1,
    blur = 0;
  if (enter === "zoom") {
    const p = interpolate(frame, [0, 10], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
    sc *= 1.35 - 0.35 * p;
    blur += (1 - p) * 16;
  } else if (enter === "whip") {
    const p = interpolate(frame, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
    tx += (1 - p) * 720;
    blur += (1 - p) * 22;
  } else if (enter === "up") {
    const p = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
    ty += (1 - p) * 1280;
  }
  if (exit === "zoom") {
    const q = interpolate(frame, [d - 8, d], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
    sc *= 1 + 0.3 * q;
    blur += q * 14;
  } else if (exit === "whip") {
    const q = interpolate(frame, [d - 8, d], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
    tx -= q * 720;
    blur += q * 22;
  }
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Organic light leak: several drifting warm blobs, screen-blended. */
export const LightLeak: React.FC<{ dur?: number }> = ({ dur = 20 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, dur * 0.45, dur], [0, 1, 0], { ...cl, easing: Easing.inOut(Easing.sin) });
  const x = interpolate(frame, [0, dur], [-20, 120], cl);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o, pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% 30%, rgba(255,190,110,1) 0%, rgba(255,110,40,0.75) 22%, rgba(255,60,20,0) 55%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${110 - x}% 75%, rgba(255,80,60,0.85) 0%, rgba(255,40,80,0) 45%)` }} />
      <AbsoluteFill style={{ background: `rgba(255,230,190,${o * 0.55})` }} />
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

export const Testimonial: React.FC<{ edit: Edit }> = ({ edit }) => {
  let cursor = 0;
  const placed = edit.blocks.map((b) => {
    const start = cursor;
    const d = f(b.dur);
    cursor += d;
    return { b, start, d };
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {placed.map(({ b, start, d }, i) => (
        <Sequence key={i} from={start} durationInFrames={d} premountFor={45}>
          <Motion enter={b.enter ?? "cut"} exit={b.exit ?? "none"} d={d}>
            {b.kind === "shot" ? <Footage b={b} d={d} /> : b.node}
          </Motion>
        </Sequence>
      ))}

      {/* light leaks on flash entrances */}
      {placed
        .filter(({ b, start }) => b.enter === "flash" && start > 0)
        .map(({ start }, i) => (
          <Sequence key={`lk${i}`} from={start - 9} durationInFrames={20}>
            <LightLeak dur={20} />
          </Sequence>
        ))}

      {edit.overlays.map((o, i) => (
        <Sequence key={`o${i}`} from={f(o.at)} durationInFrames={f(o.dur)}>
          {o.node}
        </Sequence>
      ))}

      {/* watermark on footage + scenes that allow it */}
      {placed.map(({ b, start, d }, i) =>
        b.kind === "shot" || b.watermark ? (
          <Sequence key={`w${i}`} from={start} durationInFrames={d} layout="none">
            <Watermark />
          </Sequence>
        ) : null,
      )}

      <Captions caps={edit.caps} bottom={190} />
      <Sequence from={0} durationInFrames={f(edit.outroAt)}>
        <Grain />
      </Sequence>

      {/* brand outro taken from the Sunu Boban video */}
      <Sequence from={f(edit.outroAt)} durationInFrames={f(OUTRO_SEC)}>
        <OffthreadVideo src={staticFile("outro.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>

      {/* dialogue */}
      {edit.voice.map((v, i) => (
        <Sequence key={`v${i}`} from={f(v.at)} durationInFrames={f(v.dur)}>
          <Audio
            src={staticFile(`clips/${v.src}`)}
            trimBefore={f(v.from)}
            volume={(fr) => (v.gain ?? 1) * interpolate(fr, [0, 3, f(v.dur) - 3, f(v.dur)], [0, 1, 1, 0], cl)}
          />
        </Sequence>
      ))}

      {/* music bed */}
      <Audio
        src={staticFile(edit.music.file)}
        volume={(fr) => {
          const t = fr / FPS;
          const k = edit.music.keys;
          const base = interpolate(t, k.map((x) => x[0]), k.map((x) => x[1]), cl);
          // automatic ducking under dialogue: deepest under Anna, a little less under the trainer
          let w = 0;
          let duck = base;
          for (const v of edit.voice) {
            const a = v.at - 0.25;
            const b = v.at + v.dur + 0.35;
            if (t < a || t > b) continue;
            const ww = Math.min(interpolate(t, [a, v.at], [0, 1], cl), interpolate(t, [v.at + v.dur, b], [1, 0], cl));
            if (ww > w) {
              w = ww;
              duck = Math.min(base, v.src.startsWith("20261125") ? 0.065 : 0.095);
            }
          }
          return base * (1 - w) + duck * w;
        }}
      />

      {edit.sfx.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, f(s.at))} durationInFrames={f(2)}>
          <Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.vol ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
