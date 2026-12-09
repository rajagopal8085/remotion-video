import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Badge, LowerThird } from "./components";
import {
  HookThree,
  SceneAbroad,
  SceneAds,
  SceneConsultant,
  SceneCTA,
  SceneEndUser,
  SceneGlobal,
  SceneProjects,
  SceneReveal,
  SceneSapSite,
  SceneSapDeep,
} from "./scenes";
import { Block, Edit, Enter, Grade } from "./Testimonial";
import { anton, C, poppins } from "./theme";

/* Source clips (public/clips) */
const ANNA_INTRO = "20261125_112016.mp4"; // Anna, to camera
const ANNA_STORY = "20261125_112209.mp4"; // Anna, to camera
const HOST_INTRO = "20261128_142039.mp4"; // reads notes → voice only
const TR_WHY = "20261128_142135.mp4"; // reads notes → voice only
const TR_3THINGS = "20261128_142405.mp4"; // to camera ✓
const TR_URL = "20261128_142456.mp4"; // reads notes → voice only
const TR_ONLY = "20261128_142550.mp4"; // to camera ✓
const TR_ENDUSER = "20261128_143502.mp4"; // to camera ✓
const TR_GLOBAL = "20261128_143705.mp4"; // to camera ✓
const TR_QUALITY = "20261128_143809.mp4"; // reads notes → voice only
const TR_CONSULT = "20261128_143847.mp4"; // reads notes → voice only
const TR_CHOICE = "20261128_144016.mp4"; // to camera ✓
const BR_WALKIN = "20261201_162109.mp4";
const BR_RECEPTION = "20261201_162129.mp4";
const BR_COUNSEL_A = "20261201_162147.mp4";
const BR_COUNSEL_B = "20261201_162201.mp4";
const BR_COUNSEL_SIDE = "20261201_162217.mp4";
const BR_LAB = "20261201_162244.mp4";
const BR_DESK = "20261201_162255.mp4";
const BR_WIDE = "20261201_162331.mp4";

type V =
  | { shot: string; from?: number; sync?: boolean; dur?: number; zoom?: [number, number]; origin?: [number, number]; grade?: Grade; enter?: Enter; exit?: "zoom" | "whip" | "none" }
  | { scene: React.ReactNode; dur?: number; enter?: Enter; exit?: "zoom" | "whip" | "none"; watermark?: boolean };

/**
 * Beat = one piece of dialogue (or silence) + the pictures that cover it.
 * Pictures play in order; the last one without `dur` fills the remaining time.
 * `sync: true` keeps a talking-head shot lip-synced to the dialogue.
 */
class Builder {
  t = 0;
  e: Edit = { blocks: [], voice: [], overlays: [], caps: [], sfx: [], music: { file: "music.wav", keys: [] }, outroAt: 0 };

  beat(o: { src?: string; from?: number; to?: number; dur?: number; caps?: [number, number, string][]; v: V[] }) {
    const at = this.t;
    const total = o.src ? o.to! - o.from! : o.dur!;
    if (o.src) this.e.voice.push({ src: o.src, from: o.from!, at, dur: total });
    let used = 0;
    for (const v of o.v) {
      const d = v.dur ?? total - used;
      if ("shot" in v) {
        const from = v.sync ? o.from! + used : (v.from ?? 0);
        this.e.blocks.push({ kind: "shot", src: v.shot, from, dur: d, zoom: v.zoom, origin: v.origin, grade: v.grade, enter: v.enter, exit: v.exit } as Block);
      } else {
        this.e.blocks.push({ kind: "scene", node: v.scene, dur: d, enter: v.enter, exit: v.exit, watermark: v.watermark ?? true });
      }
      used += d;
    }
    for (const [a, b, text] of o.caps ?? []) this.e.caps.push({ from: at + (a - o.from!), to: at + (b - o.from!), text });
    this.t += total;
    return at;
  }
  over(at: number, dur: number, node: React.ReactNode) {
    this.e.overlays.push({ at, dur, node });
  }
  sfx(at: number, file: Edit["sfx"][number]["file"], vol = 0.5) {
    this.e.sfx.push({ at, file, vol });
  }
}

const TRN: Grade = "trainer";

/* ================================================================== */
/* LONG VERSION                                                        */
/* ================================================================== */

export const buildLong = (): Edit => {
  const b = new Builder();

  // 1. HOOK — trainer to camera: "3 things you must check"
  const h = b.beat({
    src: TR_3THINGS,
    from: 0.0,
    to: 6.4,
    caps: [
      [0.05, 3.0, "Choosing an *authorised SAP centre?"],
      [3.0, 6.35, "Check these *3~things first"],
    ],
    v: [{ shot: TR_3THINGS, sync: true, grade: TRN, zoom: [1.12, 1.22], origin: [50, 42], exit: "zoom" }],
  });
  b.over(h + 0.15, 6.1, <HookThree />);
  b.sfx(0, "impact", 0.6);
  b.sfx(5.3, "riser", 0.4);

  // 2. Story intro — host VO over Anna's walk-in montage
  const s2 = b.beat({
    src: HOST_INTRO,
    from: 0.0,
    to: 10.4,
    caps: [
      [0.2, 3.2, "Anna saw SAP's *abroad~opportunities"],
      [3.2, 6.8, "and came to *G-TEC~Perumbavoor to learn SAP"],
      [6.9, 10.3, "This is her *SAP~Global~Certification story"],
    ],
    v: [
      { shot: BR_WALKIN, from: 0.0, dur: 3.4, zoom: [1.18, 1.02], origin: [40, 30], enter: "flash" },
      { shot: BR_WALKIN, from: 3.7, dur: 2.0, zoom: [1.05, 1.15], enter: "zoom" },
      { shot: BR_RECEPTION, from: 1.0, dur: 3.0, zoom: [1.0, 1.1], enter: "whip" },
      { shot: BR_RECEPTION, from: 7.2, zoom: [1.1, 1.18], origin: [55, 55], enter: "zoom", exit: "whip" },
    ],
  });
  b.over(s2 + 0.3, 3.0, <StoryTitle />);
  b.sfx(s2 + 3.35, "whoosh", 0.35);
  b.sfx(s2 + 5.35, "swoosh", 0.4);

  // 3. Anna introduces herself
  const s3 = b.beat({
    src: ANNA_INTRO,
    from: 0.0,
    to: 6.1,
    caps: [
      [0.05, 2.0, "Hi, I'm *Anna"],
      [2.0, 6.05, "I completed *SAP~Global~Certification at *G-TEC~Perumbavoor"],
    ],
    v: [{ shot: ANNA_INTRO, sync: true, grade: "anna", zoom: [1.05, 1.14], origin: [50, 38], enter: "whip" }],
  });
  b.over(s3 + 0.5, 5.4, <LowerThird name="ANNA" title="SAP Global Certified · G-TEC Perumbavoor" dur={162} />);
  b.sfx(s3 - 0.2, "whoosh", 0.4);

  // 4. The dream: a job abroad
  const s4 = b.beat({
    src: ANNA_STORY,
    from: 0.05,
    to: 10.4,
    caps: [
      [0.1, 3.0, "While processing my visa to go *abroad,"],
      [3.0, 6.6, "I searched for job opportunities"],
      [6.6, 10.35, "*SAP~Global~Certification was a *must"],
    ],
    v: [
      { shot: ANNA_STORY, sync: true, dur: 3.9, grade: "anna", zoom: [1.06, 1.16], origin: [50, 36], enter: "zoom" },
      { scene: <SceneAbroad />, enter: "zoom", exit: "whip" },
    ],
  });
  b.sfx(s4 + 3.85, "swoosh", 0.4);

  // 5. Social-media ads
  const s5 = b.beat({
    src: ANNA_STORY,
    from: 11.45,
    to: 15.75,
    caps: [[11.5, 15.7, "There were so many *ads on social media"]],
    v: [{ scene: <SceneAds />, enter: "whip" }],
  });
  b.sfx(s5 + 0.6, "pop", 0.35);

  // 6. Studied at G-TEC Perumbavoor before
  const s6 = b.beat({
    src: ANNA_STORY,
    from: 17.2,
    to: 25.5,
    caps: [
      [17.25, 20.3, "I had already studied *accounting"],
      [20.3, 23.2, "and a diploma at *G-TEC~Perumbavoor"],
      [23.3, 25.5, "So my first choice was *G-TEC~Perumbavoor"],
    ],
    v: [
      { shot: BR_COUNSEL_SIDE, from: 2.0, dur: 3.0, zoom: [1.12, 1.0], enter: "flash" },
      { shot: BR_COUNSEL_A, from: 3.0, dur: 2.8, zoom: [1.0, 1.12], origin: [45, 55], enter: "zoom" },
      { shot: ANNA_STORY, sync: true, grade: "anna", zoom: [1.12, 1.2], origin: [50, 36], enter: "whip" },
    ],
  });
  b.sfx(s6 + 5.6, "whoosh", 0.3);

  // 7. Authorised → she joined
  const s7 = b.beat({
    src: ANNA_STORY,
    from: 25.5,
    to: 38.1,
    caps: [
      [25.5, 29.5, "I learned they're *authorised"],
      [29.5, 33.2, "to provide *SAP~Global~Certification"],
      [33.2, 38.05, "and that's how I *joined G-TEC~Perumbavoor"],
    ],
    v: [
      { shot: ANNA_STORY, sync: true, dur: 5.5, grade: "anna", zoom: [1.04, 1.14], origin: [50, 36], enter: "zoom" },
      { shot: BR_WIDE, from: 2.0, dur: 3.5, zoom: [1.0, 1.12], enter: "whip" },
      { shot: BR_DESK, from: 6.0, zoom: [1.12, 1.0], enter: "zoom", exit: "zoom" },
    ],
  });
  b.sfx(s7 + 11.4, "riser", 0.45);

  // 8. Kinetic reveal over the G-TEC Perumbavoor building
  const s8 = b.beat({
    dur: 3.8,
    v: [{ scene: <SceneReveal lines={["THAT'S WHEN SHE KNEW", "*G-TEC", "*PERUMBAVOOR", "IS AN _AUTHORISED", "_SAP _TRAINING _PARTNER"]} />, enter: "flash", watermark: false }],
  });
  b.sfx(s8, "impact", 0.75);

  // 9. Trainer VO: Anna learned the difference
  const s9 = b.beat({
    src: TR_WHY,
    from: 4.6,
    to: 10.5,
    caps: [
      [4.6, 7.5, "At *G-TEC~Perumbavoor, Anna learned"],
      [7.5, 10.45, "the difference between *end-user & *global certification"],
    ],
    v: [
      { shot: BR_COUNSEL_SIDE, from: 10.0, dur: 3.0, zoom: [1.0, 1.1], enter: "whip" },
      { shot: BR_COUNSEL_B, from: 2.0, zoom: [1.1, 1.0], enter: "zoom", exit: "zoom" },
    ],
  });
  b.sfx(s9 - 0.2, "whoosh", 0.4);

  // 10. CHECK #1 — authorisation (VO over animation)
  const s10 = b.beat({
    src: TR_URL,
    from: 0.0,
    to: 10.35,
    caps: [
      [0.0, 2.6, "*#1 Check the institute's *authorisation"],
      [2.6, 6.0, "Visit *sapindiacareer.com/institutes"],
      [6.0, 10.3, "See the authorised institutes in *India & *Kerala"],
    ],
    v: [{ scene: <SceneSapSite />, enter: "zoom" }],
  });
  b.sfx(s10, "swoosh", 0.4);
  b.sfx(s10 + 6.0, "whoosh", 0.3);
  b.sfx(s10 + 6.7, "pop", 0.35);
  b.sfx(s10 + 7.4, "ding", 0.4);

  // 11. To camera: only authorised partner in Kerala
  const s11 = b.beat({
    src: TR_ONLY,
    from: 0.0,
    to: 3.3,
    caps: [[0.0, 3.25, "*G-TEC is the only *authorised SAP partner in Kerala"]],
    v: [{ shot: TR_ONLY, sync: true, grade: TRN, zoom: [1.12, 1.22], origin: [50, 45], enter: "flash" }],
  });
  b.over(s11 + 0.15, 3.1, <Badge line1="KERALA'S ONLY" line2="AUTHORISED SAP PARTNER" top={200} />);
  b.sfx(s11 + 0.15, "impact", 0.45);

  // 12. CHECK #2 — end-user vs global (to camera + animations)
  const s12 = b.beat({
    src: TR_ENDUSER,
    from: 0.0,
    to: 15.8,
    caps: [
      [0.05, 2.1, "*#2 What is an *end-user certificate?"],
      [2.1, 7.5, "Just a course-completion certificate from an institute"],
      [7.6, 10.2, "And *SAP~Global~Certification?"],
      [10.3, 15.75, "An authorised certification issued by *SAP~Germany"],
    ],
    v: [
      { shot: TR_ENDUSER, sync: true, dur: 2.1, grade: TRN, zoom: [1.1, 1.18], origin: [50, 42], enter: "whip" },
      { scene: <SceneEndUser />, dur: 5.5, enter: "zoom" },
      { shot: TR_ENDUSER, sync: true, dur: 2.7, grade: TRN, zoom: [1.18, 1.1], origin: [50, 42], enter: "whip" },
      { scene: <SceneGlobal />, enter: "zoom", exit: "whip" },
    ],
  });
  b.sfx(s12 - 0.2, "whoosh", 0.4);
  b.sfx(s12 + 2.1, "swoosh", 0.4);
  b.sfx(s12 + 4.1, "impact", 0.35);
  b.sfx(s12 + 10.3, "swoosh", 0.4);
  b.sfx(s12 + 12.6, "ding", 0.35);

  // 13. CHECK #3 — consultant vs trainer (VO over animation)
  const s13 = b.beat({
    src: TR_QUALITY,
    from: 0.0,
    to: 8.6,
    caps: [
      [0.0, 4.2, "*#3 For quality training, is your trainer"],
      [4.2, 8.55, "a *certified SAP consultant — or just a trainer?"],
    ],
    v: [{ scene: <SceneConsultant />, enter: "whip" }],
  });
  b.sfx(s13 + 0.8, "pop", 0.3);
  b.sfx(s13 + 5.0, "impact", 0.35);

  // 14. Real-time projects
  b.beat({
    src: TR_CONSULT,
    from: 0.1,
    to: 7.6,
    caps: [
      [0.1, 3.8, "Only a *certified~consultant"],
      [3.8, 7.55, "can train you with *real-time~projects"],
    ],
    v: [
      { scene: <SceneProjects />, dur: 5.3, enter: "zoom" },
      { shot: BR_LAB, from: 0.0, zoom: [1.15, 1.0], enter: "flash", exit: "zoom" },
    ],
  });

  // 15. Close — to camera
  const s15 = b.beat({
    src: TR_CHOICE,
    from: 0.0,
    to: 6.75,
    caps: [
      [0.0, 2.9, "Want to learn SAP from an *authorised~partner?"],
      [2.9, 6.7, "*G-TEC~Perumbavoor is your best choice"],
    ],
    v: [
      { shot: TR_CHOICE, sync: true, dur: 4.3, grade: TRN, zoom: [1.08, 1.18], origin: [50, 42], enter: "zoom" },
      { shot: BR_WIDE, from: 10.0, zoom: [1.0, 1.12], enter: "whip", exit: "zoom" },
    ],
  });
  b.sfx(s15 + 4.1, "whoosh", 0.35);

  // 16. CTA → brand outro
  const s16 = b.beat({ dur: 3.6, v: [{ scene: <SceneCTA sub="Authorised SAP Training Partner" />, enter: "up", watermark: false }] });
  b.sfx(s16, "swoosh", 0.45);
  b.e.outroAt = b.t;

  const end = b.t;
  b.e.music = {
    file: "music_long.wav",
    keys: [
      [0, 0.5],
      [6.2, 0.5],
      [6.6, 0.16],
      [s8 - 0.3, 0.16],
      [s8, 0.6],
      [s8 + 3.6, 0.6],
      [s8 + 4.0, 0.15],
      [s16 - 0.3, 0.15],
      [s16, 0.55],
      [end - 0.4, 0.45],
      [end + 0.3, 0],
    ],
  };
  return b.e;
};

/* ================================================================== */
/* SHORT VERSION (Meta ads, ~48s)                                      */
/* ================================================================== */

export const buildShort = (): Edit => {
  const b = new Builder();

  const h = b.beat({
    src: TR_3THINGS,
    from: 0.0,
    to: 6.4,
    caps: [
      [0.05, 3.0, "Choosing an *authorised SAP centre?"],
      [3.0, 6.35, "Check these *3~things first"],
    ],
    v: [{ shot: TR_3THINGS, sync: true, grade: TRN, zoom: [1.12, 1.22], origin: [50, 42], exit: "zoom" }],
  });
  b.over(h + 0.15, 6.1, <HookThree />);
  b.sfx(0, "impact", 0.6);
  b.sfx(5.3, "riser", 0.4);

  const s2 = b.beat({
    src: ANNA_INTRO,
    from: 0.0,
    to: 6.1,
    caps: [
      [0.05, 2.0, "Hi, I'm *Anna"],
      [2.0, 6.05, "I completed *SAP~Global~Certification at *G-TEC~Perumbavoor"],
    ],
    v: [
      { shot: BR_WALKIN, from: 0.2, dur: 2.0, zoom: [1.18, 1.05], origin: [40, 30], enter: "flash" },
      { shot: ANNA_INTRO, sync: true, grade: "anna", zoom: [1.05, 1.14], origin: [50, 38], enter: "whip" },
    ],
  });
  b.over(s2 + 2.3, 3.7, <LowerThird name="ANNA" title="SAP Global Certified · G-TEC Perumbavoor" dur={111} />);
  b.sfx(s2 + 1.85, "whoosh", 0.4);

  const sV = b.beat({
    src: TR_URL,
    from: 0.0,
    to: 6.0,
    caps: [
      [0.0, 2.6, "*#1 Check the institute's *authorisation"],
      [2.6, 6.0, "Visit *sapindiacareer.com/institutes"],
    ],
    v: [{ scene: <SceneSapSite p1={1.4} p2={3.0} />, enter: "zoom" }],
  });
  b.sfx(sV - 0.2, "whoosh", 0.4);
  b.sfx(sV + 3.0, "whoosh", 0.3);
  b.sfx(sV + 3.9, "ding", 0.4);

  const s3 = b.beat({
    src: TR_ONLY,
    from: 0.0,
    to: 3.3,
    caps: [[0.0, 3.25, "*G-TEC is the only *authorised SAP partner in Kerala"]],
    v: [{ shot: TR_ONLY, sync: true, grade: TRN, zoom: [1.12, 1.22], origin: [50, 45], enter: "flash" }],
  });
  b.over(s3 + 0.15, 3.1, <Badge line1="KERALA'S ONLY" line2="AUTHORISED SAP PARTNER" top={200} />);
  b.sfx(s3 + 0.15, "impact", 0.45);

  const s4 = b.beat({
    src: TR_GLOBAL,
    from: 0.3,
    to: 7.8,
    caps: [
      [0.3, 2.75, "*#2 What is *Global~Certification?"],
      [2.8, 7.75, "A globally valid certification from *SAP~Germany"],
    ],
    v: [
      { shot: TR_GLOBAL, sync: true, dur: 2.5, grade: TRN, zoom: [1.1, 1.18], origin: [50, 42], enter: "whip" },
      { scene: <SceneGlobal />, enter: "zoom", exit: "whip" },
    ],
  });
  b.sfx(s4 - 0.2, "whoosh", 0.4);
  b.sfx(s4 + 2.5, "swoosh", 0.4);
  b.sfx(s4 + 4.8, "ding", 0.35);

  const s5 = b.beat({
    src: TR_CONSULT,
    from: 0.1,
    to: 7.6,
    caps: [
      [0.1, 3.8, "*#3 Only a *certified~consultant"],
      [3.8, 7.55, "can train you with *real-time~projects"],
    ],
    v: [{ scene: <SceneProjects />, enter: "whip" }],
  });
  b.sfx(s5 + 1.5, "pop", 0.3);

  b.beat({
    src: TR_CHOICE,
    from: 0.0,
    to: 6.75,
    caps: [
      [0.0, 2.9, "Want to learn SAP from an *authorised~partner?"],
      [2.9, 6.7, "*G-TEC~Perumbavoor is your best choice"],
    ],
    v: [
      { shot: TR_CHOICE, sync: true, dur: 4.3, grade: TRN, zoom: [1.08, 1.18], origin: [50, 42], enter: "flash" },
      { shot: BR_WIDE, from: 10.0, zoom: [1.0, 1.12], enter: "whip", exit: "zoom" },
    ],
  });

  const s7 = b.beat({ dur: 3.3, v: [{ scene: <SceneCTA sub="Authorised SAP Training Partner" />, enter: "up", watermark: false }] });
  b.sfx(s7, "swoosh", 0.45);
  b.e.outroAt = b.t;
  const end = b.t;
  b.e.music = {
    file: "music_short.wav",
    keys: [
      [0, 0.5],
      [6.2, 0.5],
      [6.6, 0.17],
      [s7 - 0.3, 0.17],
      [s7, 0.55],
      [end - 0.4, 0.45],
      [end + 0.3, 0],
    ],
  };
  return b.e;
};

/* ------------------------------------------------------------------ */

const StoryTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 13, stiffness: 150 } });
  const c = spring({ frame: frame - 7, fps, config: { damping: 12, stiffness: 160 } });
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 210, opacity: out }}>
      <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: 30, color: "white", letterSpacing: 6, textShadow: "0 4px 18px rgba(0,0,0,0.9)", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
        MEET ANNA
      </div>
      <div style={{ marginTop: 10, background: C.red, padding: "6px 22px", fontFamily: anton, fontSize: 46, color: "white", transform: `scale(${c})`, boxShadow: "0 10px 40px rgba(227,20,27,0.6)", textAlign: "center" }}>
        ABROAD DREAM → SAP GLOBAL CERTIFIED
      </div>
    </AbsoluteFill>
  );
};


/* ================================================================== */
/* UNDER-2-MINUTE LONG FORMAT (clear pacing, full sentences, deep SAP walkthrough) */
/* ================================================================== */

export const buildTwoMin = (): Edit => {
  const b = new Builder();

  // 1. Hook — trimmed tight to the spoken words (no waiting)
  const h = b.beat({
    src: TR_3THINGS,
    from: 0.33,
    to: 5.6,
    caps: [
      [0.35, 3.0, "Choosing an *authorised SAP centre?"],
      [3.0, 5.58, "Check these *3~things first"],
    ],
    v: [{ shot: TR_3THINGS, sync: true, grade: TRN, zoom: [1.12, 1.2], origin: [50, 42], exit: "zoom" }],
  });
  b.over(h + 0.1, 5.1, <HookThree />);
  b.sfx(0, "impact", 0.55);
  b.sfx(4.4, "riser", 0.35);

  // 2. Meet Anna — host VO over the walk-in
  const s2 = b.beat({
    src: HOST_INTRO,
    from: 0.42,
    to: 6.95,
    caps: [
      [0.45, 3.4, "Anna saw SAP's *abroad~opportunities"],
      [3.4, 6.9, "and came to *G-TEC~Perumbavoor to learn SAP"],
    ],
    v: [
      { shot: BR_WALKIN, from: 0.0, dur: 3.5, zoom: [1.16, 1.02], origin: [40, 30], enter: "flash" },
      { shot: BR_RECEPTION, from: 1.0, zoom: [1.0, 1.1], enter: "zoom" },
    ],
  });
  b.over(s2 + 0.3, 3.0, <StoryTitle />);
  b.sfx(s2 + 3.3, "whoosh", 0.3);

  // 3. Anna intro (full sentence)
  const s3 = b.beat({
    src: ANNA_INTRO,
    from: 0.03,
    to: 7.7,
    caps: [
      [0.05, 2.0, "Hi, I'm *Anna"],
      [2.0, 7.65, "I completed *SAP~Global~Certification at *G-TEC~Perumbavoor"],
    ],
    v: [{ shot: ANNA_INTRO, sync: true, grade: "anna", zoom: [1.04, 1.14], origin: [50, 38], enter: "flash" }],
  });
  b.over(s3 + 0.5, 6.6, <LowerThird name="ANNA" title="SAP Global Certified · G-TEC Perumbavoor" dur={198} />);

  // 4. The dream abroad
  b.beat({
    src: ANNA_STORY,
    from: 0.05,
    to: 10.4,
    caps: [
      [0.1, 3.0, "While processing my visa to go *abroad,"],
      [3.0, 6.6, "I searched for job opportunities"],
      [6.6, 10.35, "*SAP~Global~Certification was a *must"],
    ],
    v: [
      { shot: ANNA_STORY, sync: true, dur: 4.0, grade: "anna", zoom: [1.05, 1.14], origin: [50, 36], enter: "zoom" },
      { scene: <SceneAbroad />, enter: "zoom", exit: "zoom" },
    ],
  });

  // 5. First choice: G-TEC Perumbavoor
  b.beat({
    src: ANNA_STORY,
    from: 23.28,
    to: 25.5,
    caps: [[23.3, 25.5, "So my first choice was *G-TEC~Perumbavoor"]],
    v: [{ shot: BR_COUNSEL_SIDE, from: 2.0, zoom: [1.1, 1.0], enter: "flash" }],
  });

  // 6. Authorised → joined
  const s6 = b.beat({
    src: ANNA_STORY,
    from: 25.5,
    to: 38.34,
    caps: [
      [25.5, 29.5, "I learned they're *authorised"],
      [29.5, 33.2, "to provide *SAP~Global~Certification"],
      [33.2, 38.3, "and that's how I *joined G-TEC~Perumbavoor"],
    ],
    v: [
      { shot: ANNA_STORY, sync: true, dur: 5.6, grade: "anna", zoom: [1.04, 1.13], origin: [50, 36], enter: "zoom" },
      { shot: BR_WIDE, from: 2.0, dur: 3.6, zoom: [1.0, 1.1], enter: "zoom" },
      { shot: BR_DESK, from: 6.0, zoom: [1.1, 1.0], enter: "zoom", exit: "zoom" },
    ],
  });
  b.sfx(s6 + 11.6, "riser", 0.4);

  // 7. Reveal over the building
  const s7 = b.beat({
    dur: 3.5,
    v: [{ scene: <SceneReveal lines={["THAT'S WHEN SHE KNEW", "*G-TEC", "*PERUMBAVOOR", "IS AN _AUTHORISED", "_SAP _TRAINING _PARTNER"]} />, enter: "flash", watermark: false }],
  });
  b.sfx(s7, "impact", 0.7);

  // 8. CHECK #1 — full walkthrough of SAP's official site (VO + 2s hold on G-TEC)
  const s8 = b.beat({
    src: TR_URL,
    from: 0.0,
    to: 12.6,
    caps: [
      [0.0, 3.0, "*#1 To check an institute's *authorisation,"],
      [3.0, 7.0, "visit *sapindiacareer.com/institutes"],
      [7.0, 12.55, "and see which institutes are authorised in *India & *Kerala"],
    ],
    v: [{ scene: <SceneSapDeep />, dur: 14.6, enter: "zoom", watermark: false }],
  });
  // the scene runs 2s past the dialogue: extend the timeline to match
  b.t += 2.0;
  b.sfx(s8 + 1.9, "pop", 0.35);
  b.sfx(s8 + 2.4, "swoosh", 0.3);
  b.sfx(s8 + 5.2, "swoosh", 0.25);
  b.sfx(s8 + 8.0, "swoosh", 0.25);
  b.sfx(s8 + 10.6, "whoosh", 0.35);
  b.sfx(s8 + 11.9, "ding", 0.45);

  // 9. Only authorised partner in Kerala — to camera
  const s9 = b.beat({
    src: TR_ONLY,
    from: 0.03,
    to: 3.55,
    caps: [[0.05, 3.5, "*G-TEC is the only *authorised SAP partner in Kerala"]],
    v: [{ shot: TR_ONLY, sync: true, grade: TRN, zoom: [1.12, 1.2], origin: [50, 45], enter: "flash" }],
  });
  b.over(s9 + 0.15, 3.3, <Badge line1="KERALA'S ONLY" line2="AUTHORISED SAP PARTNER" top={200} />);
  b.sfx(s9 + 0.15, "impact", 0.4);

  // 10. CHECK #2 — certificates
  const s10 = b.beat({
    src: TR_ENDUSER,
    from: 0.38,
    to: 15.95,
    caps: [
      [0.4, 2.35, "*#2 What is an *end-user certificate?"],
      [2.35, 7.5, "Just a course-completion certificate from an institute"],
      [7.6, 10.35, "What is *SAP~Global~Certification?"],
      [10.4, 15.9, "A certification authorised & issued by *SAP~Germany"],
    ],
    v: [
      { shot: TR_ENDUSER, sync: true, dur: 2.0, grade: TRN, zoom: [1.1, 1.16], origin: [50, 42], enter: "flash" },
      { scene: <SceneEndUser />, dur: 5.2, enter: "zoom" },
      { shot: TR_ENDUSER, sync: true, dur: 2.8, grade: TRN, zoom: [1.16, 1.1], origin: [50, 42], enter: "zoom" },
      { scene: <SceneGlobal />, enter: "zoom", exit: "zoom" },
    ],
  });
  b.sfx(s10 + 2.0, "swoosh", 0.35);
  b.sfx(s10 + 4.0, "impact", 0.3);
  b.sfx(s10 + 10.0, "swoosh", 0.35);
  b.sfx(s10 + 12.3, "ding", 0.35);

  // 11. CHECK #3 — trainer quality (full sentence)
  const s11 = b.beat({
    src: TR_QUALITY,
    from: 0.05,
    to: 10.1,
    caps: [
      [0.05, 3.0, "*#3 If you expect *quality~training,"],
      [3.0, 6.5, "check if your trainer is a *globally~certified"],
      [6.5, 10.05, "SAP consultant — or *just~a~trainer"],
    ],
    v: [{ scene: <SceneConsultant />, enter: "flash" }],
  });
  b.sfx(s11 + 0.8, "pop", 0.3);
  b.sfx(s11 + 5.0, "impact", 0.3);

  // 12. Real-time projects (full sentence)
  b.beat({
    src: TR_CONSULT,
    from: 0.05,
    to: 9.6,
    caps: [
      [0.05, 4.5, "Because only a *certified~SAP~consultant"],
      [4.5, 9.55, "can train you with *real-time~projects"],
    ],
    v: [
      { scene: <SceneProjects />, dur: 7.2, enter: "zoom" },
      { shot: BR_LAB, from: 0.0, zoom: [1.12, 1.0], enter: "flash", exit: "zoom" },
    ],
  });

  // 13. Close — to camera
  b.beat({
    src: TR_CHOICE,
    from: 0.1,
    to: 6.6,
    caps: [
      [0.1, 2.9, "Want to learn SAP from an *authorised~partner?"],
      [2.9, 6.55, "*G-TEC~Perumbavoor is your best choice"],
    ],
    v: [
      { shot: TR_CHOICE, sync: true, dur: 4.2, grade: TRN, zoom: [1.06, 1.15], origin: [50, 42], enter: "flash" },
      { shot: BR_WIDE, from: 10.0, zoom: [1.0, 1.1], enter: "zoom", exit: "zoom" },
    ],
  });

  // 14. CTA → brand outro
  const s14 = b.beat({ dur: 3.3, v: [{ scene: <SceneCTA sub="Authorised SAP Training Partner" />, enter: "up", watermark: false }] });
  b.sfx(s14, "swoosh", 0.45);
  b.e.outroAt = b.t;
  const end = b.t;
  b.e.music = {
    file: "music_2min.wav",
    keys: [
      [0, 0.5],
      [s7 - 0.2, 0.2],
      [s7, 0.6],
      [s7 + 3.3, 0.6],
      [s7 + 3.6, 0.2],
      [s8 + 12.6, 0.2],
      [s8 + 12.8, 0.45], // let the music breathe on the G-TEC listing
      [s8 + 14.4, 0.45],
      [s8 + 14.7, 0.2],
      [s14 - 0.3, 0.2],
      [s14, 0.55],
      [end - 0.4, 0.45],
      [end + 0.3, 0],
    ],
  };
  // eslint-disable-next-line no-console
  if (typeof window === "undefined") console.log("TWO_MIN_SECTIONS", JSON.stringify({ s7, s8, s14, end }));
  return b.e;
};
