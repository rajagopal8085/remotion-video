import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY_FRAMES, CLIPS, Clip, FPS, OUTRO_SOURCE_FROM, TOTAL_FRAMES, clipFrames } from "./data";
import { CaptionView, CutFlash, OverlayView, RED, TopBadge } from "./Graphics";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sec = (s: number) => Math.round(s * FPS);

// Where each clip starts on the timeline
const STARTS = CLIPS.reduce<number[]>((acc, c, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + clipFrames(CLIPS[i - 1]));
  return acc;
}, []);

/** The GCON promo playing behind the speaker, darkened so she and the text pop. */
const Background: React.FC = () => (
  <AbsoluteFill>
    <Video src={staticFile("gcon.mp4")} loop muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.6) saturate(1.15) blur(5px)", transform: "scale(1.06)" }} />
    {/* readability gradients + vignette */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,18,0.6) 0%, rgba(5,7,18,0.15) 32%, rgba(5,7,18,0) 55%, rgba(5,7,18,0.65) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);

/** Matted speaker, pinned to the bottom edge, with punch-in + pop on every cut. */
const Speaker: React.FC<{ clip: Clip; dur: number }> = ({ clip, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  const drift = interpolate(frame, [0, dur], [0, 0.035], clamp); // slow push-in
  const scale = clip.zoom * (1.06 - 0.06 * pop) + drift;
  const shiftY = 1920 - clip.bottom * 1.5 + 8; // sit the table line on the frame bottom
  return (
    <AbsoluteFill style={{ transform: `translateY(${shiftY}px)` }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `50% ${clip.bottom * 1.5}px` }}>
        <Video
          src={staticFile(`fg/${clip.id}.webm`)}
          trimBefore={sec(clip.trimIn)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: `drop-shadow(0 0 26px rgba(226,27,45,0.45)) drop-shadow(0 0 4px rgba(255,255,255,0.35))` }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ClipScene: React.FC<{ clip: Clip }> = ({ clip }) => {
  const dur = clipFrames(clip);
  return (
    <AbsoluteFill>
      <Speaker clip={clip} dur={dur} />
      <Audio src={staticFile(`audio/${clip.id}.wav`)} trimBefore={sec(clip.trimIn)} volume={1} />
      {clip.overlays.map((o, i) => (
        <Sequence key={`o${i}`} from={sec(o.from)} durationInFrames={Math.max(1, Math.min(dur, sec(o.to)) - sec(o.from))} layout="none" name={`${o.kind}`}>
          <OverlayView o={o} dur={Math.min(dur, sec(o.to)) - sec(o.from)} />
        </Sequence>
      ))}
      {clip.captions.map((c, i) => (
        <Sequence key={`c${i}`} from={sec(c.from)} durationInFrames={Math.max(1, Math.min(dur, sec(c.to)) - sec(c.from))} layout="none" name="caption">
          <CaptionView cap={c} dur={Math.min(dur, sec(c.to)) - sec(c.from)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, BODY_FRAMES], [0, 100], clamp);
  return <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${p}%`, background: `linear-gradient(90deg, ${RED}, #ff6a6a)`, boxShadow: `0 0 18px ${RED}` }} />;
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 18], [1.25, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const blur = interpolate(frame, [0, 12], [18, 0], clamp);
  const fadeOut = interpolate(frame, [sec(4.4), sec(5)], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black", opacity: fadeOut }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, filter: `blur(${blur}px)` }}>
        <Video src={staticFile("gcon.mp4")} trimBefore={sec(OUTRO_SOURCE_FROM)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Testimonial: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070f" }}>
      {/* Music bed: the GCON promo track, ducked under speech, lifted for the end card */}
      <Audio
        src={staticFile("gcon.mp4")}
        loop
        volume={(f) => interpolate(f, [0, 10, BODY_FRAMES - 10, BODY_FRAMES + 8, TOTAL_FRAMES - 18, TOTAL_FRAMES], [0, 0.09, 0.09, 0.55, 0.55, 0], clamp)}
      />

      <Sequence durationInFrames={BODY_FRAMES} name="Background (GCON promo)">
        <Background />
      </Sequence>

      {CLIPS.map((clip, i) => (
        <Sequence key={clip.id} from={STARTS[i]} durationInFrames={clipFrames(clip)} name={`Clip ${i + 1} · ${clip.id}`}>
          <ClipScene clip={clip} />
        </Sequence>
      ))}

      <Sequence durationInFrames={BODY_FRAMES} name="Badge + progress">
        <TopBadge />
        <ProgressBar />
      </Sequence>

      {/* cut transitions: flash + whoosh */}
      {STARTS.slice(1).map((s) => (
        <Sequence key={`t${s}`} from={s - 1} durationInFrames={10} name="cut flash">
          <CutFlash />
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.28} />
        </Sequence>
      ))}

      <Sequence from={BODY_FRAMES} name="Outro end card">
        <Outro />
      </Sequence>
      <Sequence from={BODY_FRAMES - 2} durationInFrames={12} name="outro flash">
        <CutFlash />
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
