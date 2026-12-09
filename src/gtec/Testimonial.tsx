import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate, OffthreadVideo } from "remotion";
import { Captions, Cap, LightFlash, Dip, Shot, ShotProps, Watermark } from "./components";
import { FPS } from "./theme";

export type ShotItem = Omit<ShotProps, "durationInFrames"> & { dur: number }; // dur in seconds
export type Overlay = { at: number; dur: number; node: React.ReactNode }; // seconds on the master timeline
export type Sfx = { at: number; file: "whoosh" | "impact" | "riser" | "ding"; vol?: number };
export type Trans = { at: number; type: "flash" | "flashWhite" | "dip" };

export type Voice = { src: string; from: number; at: number; dur: number };
export type Edit = {
  shots: ShotItem[];
  voice: Voice[];
  overlays: Overlay[];
  caps: Cap[];
  sfx: Sfx[];
  trans: Trans[];
  /** music volume envelope as [seconds, volume] keyframes */
  music: [number, number][];
  outroAt: number; // where the G-TEC brand outro starts (seconds)
  hideWatermark?: [number, number][];
};

export const OUTRO_SEC = 7.55;

export const editDuration = (e: Edit) => Math.round((e.outroAt + OUTRO_SEC) * FPS);

export const Testimonial: React.FC<{ edit: Edit }> = ({ edit }) => {
  let cursor = 0;
  const f = (sec: number) => Math.round(sec * FPS);
  const musicKeys = edit.music;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* footage */}
      {edit.shots.map((sh, i) => {
        const start = cursor;
        const d = f(sh.dur);
        cursor += d;
        const { dur, ...rest } = sh;
        return (
          <Sequence key={i} from={start} durationInFrames={d} premountFor={30}>
            <Shot {...rest} durationInFrames={d} />
          </Sequence>
        );
      })}

      {/* overlays (cards, kinetic text, lower thirds) */}
      {edit.overlays.map((o, i) => (
        <Sequence key={`o${i}`} from={f(o.at)} durationInFrames={f(o.dur)}>
          {o.node}
        </Sequence>
      ))}

      {/* watermark across the body (not on full-screen cards / outro) */}
      <Sequence from={0} durationInFrames={f(edit.outroAt)}>
        <WatermarkGate hide={edit.hideWatermark ?? []} />
      </Sequence>

      {/* captions */}
      <Captions caps={edit.caps} />

      {/* transitions */}
      {edit.trans.map((t, i) => {
        const d = t.type === "dip" ? 12 : 16;
        return (
          <Sequence key={`t${i}`} from={f(t.at) - d / 2} durationInFrames={d}>
            {t.type === "dip" ? <Dip dur={d} /> : <LightFlash dur={d} hue={t.type === "flash" ? "warm" : "white"} />}
          </Sequence>
        );
      })}

      {/* G-TEC brand outro (taken from the Sunu Boban video) */}
      <Sequence from={f(edit.outroAt)} durationInFrames={f(OUTRO_SEC)}>
        <OffthreadVideo src={staticFile("outro.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>

      {/* voice (dialogue) track, independent of the pictures so B-roll can cover it */}
      {edit.voice.map((v, i) => (
        <Sequence key={`v${i}`} from={f(v.at)} durationInFrames={f(v.dur)}>
          <Audio src={staticFile(`clips/${v.src}`)} trimBefore={f(v.from)} />
        </Sequence>
      ))}

      {/* music bed */}
      <Audio
        src={staticFile("music.wav")}
        volume={(fr) => {
          const t = fr / FPS;
          const xs = musicKeys.map((k) => k[0]);
          const ys = musicKeys.map((k) => k[1]);
          return interpolate(t, xs, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        }}
      />

      {/* sfx */}
      {edit.sfx.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, f(s.at))} durationInFrames={f(2)}>
          <Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.vol ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const WatermarkGate: React.FC<{ hide: [number, number][] }> = ({ hide }) => {
  return (
    <>
      {/* Render the watermark in the gaps between hidden ranges */}
      {gaps(hide).map(([a, b], i) => (
        <Sequence key={i} from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round((b - a) * FPS))} layout="none">
          <Watermark />
        </Sequence>
      ))}
    </>
  );
};

function gaps(hide: [number, number][]): [number, number][] {
  const sorted = [...hide].sort((x, y) => x[0] - y[0]);
  const out: [number, number][] = [];
  let c = 0;
  for (const [a, b] of sorted) {
    if (a > c) out.push([c, a]);
    c = Math.max(c, b);
  }
  out.push([c, 9999]);
  return out;
}
