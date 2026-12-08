import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY_FRAMES, CLIPS, Clip, FPS, OUTRO_SOURCE_FROM, TOTAL_FRAMES, clipFrames } from "./data";
import { CaptionView, CutFlash, LightLeak, OverlayView, RED, TopBadge } from "./Graphics";
import { anton } from "./fonts";

const END_LABEL_TOP = 616; // y of the branch label under the end-card logo

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sec = (s: number) => Math.round(s * FPS);

// Timeline start of every clip
const STARTS = CLIPS.reduce<number[]>((acc, _c, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + clipFrames(CLIPS[i - 1]));
  return acc;
}, []);

// The GCON promo takes over the background from the first clip that has promoFrom
const PROMO_CLIP = CLIPS.findIndex((c) => c.promoFrom !== undefined);
const PROMO_START = STARTS[PROMO_CLIP] + sec(CLIPS[PROMO_CLIP].promoFrom ?? 0);
// Line the promo up so that the body ends exactly where its end card begins
const PROMO_TRIM = sec(OUTRO_SOURCE_FROM) - (BODY_FRAMES - PROMO_START);

const GRADE = "contrast(1.07) saturate(1.12) brightness(1.03)";
const ORIGIN_Y = 0.4 * 1920;

/** Shared camera move for base + foreground so they stay pixel aligned. */
const useCamera = (clip: Clip, dur: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 200, mass: 0.6 } });
  const drift = interpolate(frame, [0, dur], [0, 0.03], clamp); // slow push-in
  return clip.zoom * (1.05 - 0.05 * pop) + drift;
};

const camStyle = (scale: number): React.CSSProperties => ({ transform: `scale(${scale})`, transformOrigin: `50% ${ORIGIN_Y}px` });

/** Real footage (office background) */
const BaseLayer: React.FC<{ clip: Clip; dur: number; endAt: number }> = ({ clip, dur, endAt }) => {
  const frame = useCurrentFrame();
  const scale = useCamera(clip, dur);
  // when the promo takes over mid-clip, zoom-blur the real background away
  const out = endAt < dur ? interpolate(frame, [endAt - 6, endAt], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 20}px)` : undefined }}>
      <AbsoluteFill style={camStyle(scale * (1 + out * 0.15))}>
        <Video src={staticFile(`base/${clip.id}.mp4`)} trimBefore={sec(clip.trimIn)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADE }} />
      </AbsoluteFill>
      {/* cinematic vignette + top shade so glass text reads well */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Matted speaker, drawn above the graphics so text passes behind her head. */
const ForegroundLayer: React.FC<{ clip: Clip; dur: number; promoAt: number | null }> = ({ clip, dur, promoAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = useCamera(clip, dur);
  // In the promo section she is anchored to the bottom edge (her matte ends at the table line)
  const k = promoAt === null ? 0 : promoAt <= 0 ? 1 : spring({ frame: frame - promoAt, fps, config: { damping: 16, stiffness: 140 } });
  const bottomOnScreen = ORIGIN_Y + (clip.bottom * 1.5 - ORIGIN_Y) * scale;
  const shift = (1920 - bottomOnScreen + 6) * k;
  return (
    <AbsoluteFill style={{ transform: `translateY(${shift}px)` }}>
      <AbsoluteFill style={camStyle(scale)}>
        <Video
          src={staticFile(`fg/${clip.id}.webm`)}
          trimBefore={sec(clip.trimIn)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: `${GRADE}${k > 0.01 ? ` drop-shadow(0 0 ${28 * k}px rgba(226,27,45,${0.5 * k})) drop-shadow(0 0 3px rgba(255,255,255,${0.4 * k}))` : ""}` }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Full-frame B-roll with a punchy zoom in/out. */
const Cutaway: React.FC<{ src: string; dur: number }> = ({ src, dur }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outP = interpolate(frame, [dur - 6, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = 1.25 - 0.17 * inP + interpolate(frame, [0, dur], [0, 0.05]) + 0.2 * outP;
  return (
    <AbsoluteFill style={{ opacity: 1 - outP, filter: `blur(${(1 - inP) * 14 + outP * 14}px)` }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Video src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADE }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Branch name under the G-TEC logo on the promo's end card. */
const EndCardBranch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", top: END_LABEL_TOP, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: s }}>
      <div style={{ fontFamily: anton, fontSize: 46, letterSpacing: 10 * s + 2, color: "white", background: "#1F4FB8", padding: "4px 26px 6px", borderRadius: 10, border: "2px solid rgba(255,255,255,0.6)", boxShadow: "0 0 24px rgba(31,79,184,0.8)", transform: `scale(${0.7 + 0.3 * s})` }}>
        PERUMBAVOOR
      </div>
    </div>
  );
};

const ClipScene: React.FC<{ clip: Clip }> = ({ clip }) => {
  const dur = clipFrames(clip);
  const promoAt = clip.promoFrom === undefined ? null : sec(clip.promoFrom);
  const baseEnd = promoAt === null ? dur : promoAt;
  return (
    <AbsoluteFill>
      {baseEnd > 0 ? (
        <Sequence durationInFrames={baseEnd} layout="none" name="Real footage">
          <BaseLayer clip={clip} dur={dur} endAt={baseEnd} />
        </Sequence>
      ) : null}

      {clip.overlays.map((o, i) => {
        if ("front" in o && o.front) return null;
        const d = Math.min(dur, sec(o.to)) - sec(o.from);
        return (
          <Sequence key={`o${i}`} from={sec(o.from)} durationInFrames={Math.max(1, d)} layout="none" name={o.kind}>
            <OverlayView o={o} dur={d} />
          </Sequence>
        );
      })}

      <ForegroundLayer clip={clip} dur={dur} promoAt={promoAt} />

      {clip.cutaway ? (
        <Sequence from={sec(clip.cutaway.from)} durationInFrames={sec(clip.cutaway.to) - sec(clip.cutaway.from)} layout="none" name="B-roll cutaway">
          <Cutaway src={clip.cutaway.src} dur={sec(clip.cutaway.to) - sec(clip.cutaway.from)} />
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} />
        </Sequence>
      ) : null}

      {clip.overlays.map((o, i) => {
        if (!("front" in o && o.front)) return null;
        const d = Math.min(dur, sec(o.to)) - sec(o.from);
        return (
          <Sequence key={`f${i}`} from={sec(o.from)} durationInFrames={Math.max(1, d)} layout="none" name={`${o.kind} (front)`}>
            <OverlayView o={o} dur={d} />
          </Sequence>
        );
      })}
      <Audio src={staticFile(`audio/${clip.id}.wav`)} trimBefore={sec(clip.trimIn)} />

      {clip.captions.map((c, i) => {
        const d = Math.min(dur, sec(c.to)) - sec(c.from);
        return (
          <Sequence key={`c${i}`} from={sec(c.from)} durationInFrames={Math.max(1, d)} layout="none" name="caption">
            <CaptionView cap={c} dur={d} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** GCON promo: background for the GCON section, then continues full-frame as the end card. */
const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const bodyLeft = BODY_FRAMES - PROMO_START;
  const zoomIn = interpolate(frame, [0, 16], [1.3, 1.04], { ...clamp, easing: Easing.out(Easing.cubic) });
  const endZoom = interpolate(frame, [bodyLeft, bodyLeft + 14], [1.04, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dim = interpolate(frame, [bodyLeft - 4, bodyLeft + 8], [0.72, 1], clamp);
  const blur = interpolate(frame, [0, 10], [14, 0], clamp);
  const fadeOut = interpolate(frame, [TOTAL_FRAMES - PROMO_START - 15, TOTAL_FRAMES - PROMO_START], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeOut, backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${frame < bodyLeft ? zoomIn : endZoom})`, filter: `brightness(${dim}) blur(${blur}px)` }}>
        <Video src={staticFile("gcon.mp4")} trimBefore={PROMO_TRIM} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, BODY_FRAMES], [0, 100], clamp);
  return <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${p}%`, background: `linear-gradient(90deg, ${RED}, #ffb347)`, boxShadow: `0 0 16px ${RED}` }} />;
};

export const Testimonial: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {/* Music bed (GCON promo track, synced so the end card lands on its own music) */}
      <Audio
        src={staticFile("music/bed.wav")}
        volume={(f) =>
          interpolate(
            f,
            [0, 15, PROMO_START - 10, PROMO_START + 5, BODY_FRAMES - 5, BODY_FRAMES + 10, TOTAL_FRAMES - 15, TOTAL_FRAMES],
            [0, 0.13, 0.13, 0.2, 0.2, 0.8, 0.8, 0],
            clamp,
          )
        }
      />

      <Sequence from={PROMO_START} name="GCON promo (background → end card)">
        <Promo />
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

      {/* Transitions on every cut */}
      {STARTS.slice(1).map((s, idx) => {
        const clip = CLIPS[idx + 1];
        return (
          <Sequence key={`t${s}`} from={s - (clip.leak ? 10 : 1)} durationInFrames={clip.leak ? 24 : 9} name={clip.leak ? "light leak" : "cut flash"}>
            {clip.leak ? <LightLeak dur={24} seed={idx} /> : <CutFlash />}
            <Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} />
          </Sequence>
        );
      })}

      {/* Real office → GCON promo reveal */}
      <Sequence from={PROMO_START - 3} durationInFrames={14} name="GCON reveal flash">
        <CutFlash strength={2.2} />
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={BODY_FRAMES} durationInFrames={TOTAL_FRAMES - BODY_FRAMES - 10} name="End card branch label">
        <EndCardBranch />
      </Sequence>
      {/* Speaker exits into the end card */}
      <Sequence from={BODY_FRAMES - 3} durationInFrames={20} name="End card leak">
        <LightLeak dur={20} seed={9} />
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
