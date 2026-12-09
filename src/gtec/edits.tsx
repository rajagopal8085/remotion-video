import React from "react";
import {
  Badge,
  Checklist,
  ChapterTag,
  CtaCard,
  KineticText,
  LowerThird,
  UrlCard,
  VersusCard,
  ShotProps,
} from "./components";
import { Edit } from "./Testimonial";
import { C } from "./theme";

/* Source clips (public/clips) */
const ANNA_INTRO = "20261125_112016.mp4";
const ANNA_STORY = "20261125_112209.mp4";
const HOST_INTRO = "20261128_142039.mp4";
const TR_3THINGS = "20261128_142135.mp4";
const TR_URL = "20261128_142456.mp4";
const TR_ONLY = "20261128_142550.mp4";
const TR_ENDUSER = "20261128_143502.mp4";
const TR_GLOBAL = "20261128_143705.mp4";
const TR_QUALITY = "20261128_143809.mp4";
const TR_CONSULT = "20261128_143847.mp4";
const TR_CHOICE = "20261128_144016.mp4";
const BR_WALKIN = "20261201_162109.mp4";
const BR_RECEPTION = "20261201_162129.mp4";
const BR_COUNSEL_A = "20261201_162147.mp4";
const BR_COUNSEL_SIDE = "20261201_162217.mp4";
const BR_LAB = "20261201_162244.mp4";
const BR_WIDE = "20261201_162331.mp4";

type Pic = Omit<ShotProps, "durationInFrames" | "from" | "src"> & { src: string; from: number; dur: number };

/**
 * Timeline builder.
 * seg(): a piece of dialogue [from,to] from one clip. Pictures default to the same clip
 * (talking head) but can be covered with B-roll. Captions are given in SOURCE-clip seconds.
 */
class Builder {
  t = 0;
  e: Edit = { shots: [], voice: [], overlays: [], caps: [], sfx: [], trans: [], music: [], outroAt: 0, hideWatermark: [] };

  seg(o: {
    src: string;
    from: number;
    to: number;
    pics?: Pic[]; // B-roll / cutaways covering the dialogue, in order; remaining time = talking head
    caps?: [number, number, string][];
    head?: Partial<ShotProps>;
    trans?: "flash" | "flashWhite" | "dip";
    whoosh?: boolean;
  }) {
    const at = this.t;
    const dur = o.to - o.from;
    this.e.voice.push({ src: o.src, from: o.from, at, dur });
    let used = 0;
    for (const p of o.pics ?? []) {
      const { dur: pd, ...rest } = p;
      this.e.shots.push({ ...rest, dur: pd, muted: true });
      used += pd;
    }
    if (dur - used > 0.01) {
      this.e.shots.push({
        src: o.src,
        from: o.from + used,
        dur: dur - used,
        muted: true,
        zoom: [1.0, 1.07],
        originY: 35,
        ...o.head,
      });
    }
    for (const [a, b, text] of o.caps ?? []) {
      this.e.caps.push({ from: at + (a - o.from), to: at + (b - o.from), text });
    }
    if (o.trans && at > 0) this.e.trans.push({ at, type: o.trans });
    if (o.whoosh) this.e.sfx.push({ at: at - 0.25, file: "whoosh", vol: 0.45 });
    this.t += dur;
    return at;
  }

  /** a full-screen graphic with no dialogue */
  card(dur: number, node: React.ReactNode, sfx?: ("impact" | "whoosh" | "riser")[]) {
    const at = this.t;
    this.e.shots.push({ src: "BLACK", from: 0, dur, muted: true, grade: "none" }); // filler under the card
    this.e.overlays.push({ at, dur, node });
    this.e.hideWatermark!.push([at, at + dur]);
    for (const s of sfx ?? []) this.e.sfx.push({ at: s === "riser" ? at - 1.2 : at, file: s, vol: s === "impact" ? 0.7 : 0.45 });
    this.t += dur;
    return at;
  }

  over(at: number, dur: number, node: React.ReactNode) {
    this.e.overlays.push({ at, dur, node });
  }
}

const red = (t: string) => `<span style="color:${C.red}">${t}</span>`;

/* ================================================================== */
/* LONG VERSION                                                        */
/* ================================================================== */

export const buildLong = (): Edit => {
  const b = new Builder();

  // 1 — HOOK: host intro over the walk-in B-roll
  const s1 = b.seg({
    src: HOST_INTRO,
    from: 0.0,
    to: 10.4,
    pics: [
      { src: BR_WALKIN, from: 0.2, dur: 5.0, zoom: [1.12, 1.0], originY: 30 },
      { src: BR_RECEPTION, from: 1.5, dur: 3.0, zoom: [1.0, 1.1] },
    ],
    caps: [
      [0.2, 3.2, "Anna saw the *abroad~opportunities in SAP"],
      [3.2, 6.8, "and came to *G-TEC~Perumbavoor to learn it"],
      [6.9, 10.3, "Let's hear Anna's SAP *Global~Certification story"],
    ],
    head: { punchIn: true },
  });
  b.over(s1 + 0.3, 4.6, <HookTitle top="FROM ABROAD DREAMS" bottom="TO SAP GLOBAL CERTIFIED" />);
  b.e.sfx.push({ at: 0, file: "whoosh", vol: 0.5 });

  // 2 — Anna introduces herself
  const s2 = b.seg({
    src: ANNA_INTRO,
    from: 0.0,
    to: 6.1,
    trans: "flash",
    whoosh: true,
    head: { punchIn: true, zoom: [1.02, 1.1] },
    caps: [
      [0.05, 2.0, "Hi, my name is *Anna"],
      [2.0, 6.05, "I completed *SAP~Global~Certification at *G-TEC~Perumbavoor"],
    ],
  });
  b.over(s2 + 0.4, 5.2, <LowerThird name="ANNA" title="SAP Global Certified · G-TEC Perumbavoor" dur={156} />);

  // 3 — Anna's story
  const s3 = b.seg({
    src: ANNA_STORY,
    from: 0.05,
    to: 10.4,
    trans: "dip",
    head: { zoom: [1.0, 1.1] },
    caps: [
      [0.1, 3.0, "When I was preparing to go *abroad,"],
      [3.0, 6.6, "I searched for job opportunities"],
      [6.6, 10.35, "and found *SAP~Global~Certification was a *must"],
    ],
  });
  b.over(s3 + 0.2, 3.2, <ChapterTag num="01" text="The dream: a career abroad" dur={96} />);

  b.seg({
    src: ANNA_STORY,
    from: 11.45,
    to: 15.75,
    pics: [{ src: BR_LAB, from: 0, dur: 2.2, zoom: [1.15, 1.0], grade: "cool" }],
    caps: [[11.5, 15.7, "There were so many *ads on social media"]],
    head: { punchIn: true, zoom: [1.1, 1.15] },
  });

  b.seg({
    src: ANNA_STORY,
    from: 17.2,
    to: 25.5,
    trans: "flash",
    whoosh: true,
    pics: [
      { src: BR_COUNSEL_SIDE, from: 2.0, dur: 4.2, zoom: [1.0, 1.08] },
      { src: BR_COUNSEL_A, from: 3.0, dur: 4.1, zoom: [1.08, 1.0], originY: 55 },
    ],
    caps: [
      [17.25, 20.3, "I had already studied *accounting"],
      [20.3, 23.2, "and a diploma at *G-TEC~Perumbavoor"],
      [23.3, 25.5, "So my first priority was *G-TEC~Perumbavoor"],
    ],
  });

  b.seg({
    src: ANNA_STORY,
    from: 25.5,
    to: 38.1,
    trans: "dip",
    pics: [],
    head: { zoom: [1.0, 1.12] },
    caps: [
      [25.5, 29.5, "I understood they are *authorised"],
      [29.5, 33.2, "to provide *SAP~Global~Certification"],
      [33.2, 38.05, "and that's how I *joined here"],
    ],
  });

  // 4 — Kinetic reveal (reference style)
  b.card(
    4.4,
    <KineticText
      perWord={4}
      lines={["THAT'S WHEN SHE KNEW", "*G-TEC *PERUMBAVOOR", "IS AN _AUTHORISED", "_SAP TRAINING PARTNER"]}
    />,
    ["riser", "impact"],
  );

  // 5 — Trainer: the 3 things
  const s5 = b.seg({
    src: TR_3THINGS,
    from: 4.6,
    to: 10.5,
    trans: "flash",
    whoosh: true,
    head: { punchIn: true },
    caps: [
      [4.6, 7.5, "At *G-TEC~Perumbavoor, Anna learned"],
      [7.5, 10.45, "the difference between *end-user & *global certification"],
    ],
  });
  b.over(s5 + 0.3, 4.6, <LowerThird name="SAP TRAINER" title="G-TEC Perumbavoor" dur={138} />);

  const s5b = b.seg({
    src: TR_3THINGS,
    from: 12.35,
    to: 16.7,
    head: { zoom: [1.1, 1.18] },
    caps: [[12.4, 16.6, "*3~things to check before choosing an SAP centre"]],
  });
  b.over(
    s5b + 0.3,
    4.05,
    <Checklist
      title="BEFORE YOU JOIN SAP, CHECK:"
      items={["Is the institute SAP-authorised?", "End-user or Global Certification?", "Certified consultant or just a trainer?"]}
      startEach={[14, 30, 46]}
    />,
  );

  // 6 — #1 Authorisation
  const s6 = b.seg({
    src: TR_URL,
    from: 0.0,
    to: 10.35,
    trans: "flashWhite",
    whoosh: true,
    head: { punchIn: true },
    caps: [
      [0.0, 2.6, "*#1 Check the institute's *authorisation"],
      [2.6, 6.0, "Visit *sapindiacareer.com/institutes"],
      [6.0, 10.3, "to see authorised institutes in India & Kerala"],
    ],
  });
  b.over(s6 + 0.1, 2.4, <ChapterTag num="#1" text="Authorisation" dur={72} />);
  b.over(s6 + 2.5, 7.8, <UrlCard url="sapindiacareer.com/institutes" label="Official list of SAP authorised institutes — India & Kerala" />);
  b.e.sfx.push({ at: s6 + 2.5, file: "ding", vol: 0.3 });

  const s6b = b.seg({
    src: TR_ONLY,
    from: 0.0,
    to: 3.3,
    head: { zoom: [1.12, 1.2] },
    caps: [[0.0, 3.25, "*G-TEC is the only *authorised SAP partner in Kerala"]],
  });
  b.over(s6b + 0.1, 3.2, <Badge line1="KERALA'S ONLY" line2="AUTHORISED SAP PARTNER" />);
  b.e.sfx.push({ at: s6b + 0.1, file: "impact", vol: 0.4 });

  // 7 — #2 Certification
  const s7 = b.seg({
    src: TR_ENDUSER,
    from: 0.0,
    to: 15.8,
    trans: "flashWhite",
    whoosh: true,
    head: { zoom: [1.0, 1.1] },
    caps: [
      [0.05, 2.1, "*#2 What is an *end-user certificate?"],
      [2.1, 7.5, "Just a course completion certificate from an institute"],
      [7.6, 10.2, "What is *Global~Certification?"],
      [10.3, 15.75, "An authorised certification issued by *SAP~Germany"],
    ],
  });
  b.over(s7 + 0.1, 15.6, <VersusCard showRight={Math.round(7.6 * 30)} />);
  b.e.sfx.push({ at: s7 + 0.2, file: "whoosh", vol: 0.35 }, { at: s7 + 7.6, file: "ding", vol: 0.4 });

  // 8 — #3 Trainer quality
  const s8 = b.seg({
    src: TR_QUALITY,
    from: 0.0,
    to: 8.6,
    trans: "flashWhite",
    whoosh: true,
    head: { punchIn: true },
    caps: [
      [0.0, 4.2, "*#3 For quality training, is your trainer"],
      [4.2, 8.55, "a *globally~certified SAP consultant — or just a trainer?"],
    ],
  });
  b.over(s8 + 0.1, 4.0, <ChapterTag num="#3" text="Certified consultant or just a trainer?" dur={120} />);

  b.seg({
    src: TR_CONSULT,
    from: 0.1,
    to: 7.6,
    pics: [],
    head: { zoom: [1.1, 1.0] },
    caps: [
      [0.1, 3.8, "Only a *certified~consultant"],
      [3.8, 7.55, "can train you with *real-time~projects"],
    ],
  });

  // 9 — Close
  b.seg({
    src: TR_CHOICE,
    from: 0.0,
    to: 6.75,
    trans: "flash",
    whoosh: true,
    pics: [{ src: BR_WIDE, from: 4.0, dur: 2.6, zoom: [1.0, 1.1] }],
    head: { punchIn: true },
    caps: [
      [0.0, 2.9, "Want to learn SAP from an *authorised~partner?"],
      [2.9, 6.7, "*G-TEC~Perumbavoor is your best choice"],
    ],
  });

  // 10 — CTA card then brand outro
  b.card(
    3.8,
    <CtaCard headline={`BECOME ${red("SAP GLOBAL")}<br/>CERTIFIED`} sub="Authorised SAP Training Partner · Talk to our SAP career advisor" />,
    ["whoosh"],
  );
  b.e.outroAt = b.t;

  const end = b.t;
  b.e.music = [
    [0, 0.16],
    [10.0, 0.13],
    [s5 - 4.6, 0.13],
    [s5 - 4.4, 0.42], // kinetic card
    [s5 - 0.2, 0.42],
    [s5 + 0.3, 0.13],
    [end - 3.8, 0.13],
    [end - 3.5, 0.4],
    [end - 0.3, 0.3],
    [end + 0.4, 0.0],
  ];
  return b.e;
};

/* ================================================================== */
/* SHORT VERSION (Meta ads)                                            */
/* ================================================================== */

export const buildShort = (): Edit => {
  const b = new Builder();

  const s1 = b.seg({
    src: ANNA_STORY,
    from: 0.05,
    to: 10.4,
    pics: [{ src: BR_WALKIN, from: 0.2, dur: 4.3, zoom: [1.12, 1.0], originY: 30 }],
    head: { punchIn: true, zoom: [1.0, 1.1] },
    caps: [
      [0.1, 3.0, "When I was preparing to go *abroad,"],
      [3.0, 6.6, "I searched for job opportunities"],
      [6.6, 10.35, "and found *SAP~Global~Certification was a *must"],
    ],
  });
  b.over(s1 + 0.1, 4.2, <HookTitle top="WANT AN SAP" bottom="CAREER ABROAD?" />);
  b.e.sfx.push({ at: 0, file: "impact", vol: 0.55 }, { at: s1 + 4.3, file: "whoosh", vol: 0.4 });

  const s2 = b.seg({
    src: ANNA_INTRO,
    from: 0.0,
    to: 6.1,
    trans: "flash",
    whoosh: true,
    head: { punchIn: true, zoom: [1.02, 1.1] },
    caps: [
      [0.05, 2.0, "Hi, my name is *Anna"],
      [2.0, 6.05, "I completed *SAP~Global~Certification at *G-TEC~Perumbavoor"],
    ],
  });
  b.over(s2 + 0.3, 5.3, <LowerThird name="ANNA" title="SAP Global Certified · G-TEC Perumbavoor" dur={159} />);

  b.card(
    3.2,
    <KineticText perWord={3} lines={["SHE CHOSE", "*G-TEC *PERUMBAVOOR", "_AUTHORISED SAP", "_TRAINING PARTNER"]} />,
    ["riser", "impact"],
  );

  const s4 = b.seg({
    src: TR_ONLY,
    from: 0.0,
    to: 3.3,
    trans: "flash",
    head: { punchIn: true },
    caps: [[0.0, 3.25, "*G-TEC is the only *authorised SAP partner in Kerala"]],
  });
  b.over(s4 + 0.1, 3.2, <Badge line1="KERALA'S ONLY" line2="AUTHORISED SAP PARTNER" />);

  const s5 = b.seg({
    src: TR_GLOBAL,
    from: 0.3,
    to: 7.8,
    trans: "dip",
    head: { zoom: [1.05, 1.15] },
    caps: [
      [0.3, 2.75, "What is *Global~Certification?"],
      [2.8, 7.75, "A globally valid certification issued by *SAP~Germany"],
    ],
  });
  b.over(s5 + 0.05, 7.4, <VersusCard showRight={Math.round(2.5 * 30)} />);
  b.e.sfx.push({ at: s5 + 2.55, file: "ding", vol: 0.4 });

  b.seg({
    src: TR_CHOICE,
    from: 0.0,
    to: 6.75,
    trans: "flash",
    whoosh: true,
    pics: [{ src: BR_WIDE, from: 4.0, dur: 2.6, zoom: [1.0, 1.1] }],
    head: { punchIn: true },
    caps: [
      [0.0, 2.9, "Want to learn SAP from an *authorised~partner?"],
      [2.9, 6.7, "*G-TEC~Perumbavoor is your best choice"],
    ],
  });

  b.card(
    3.4,
    <CtaCard headline={`BECOME ${red("SAP GLOBAL")}<br/>CERTIFIED`} sub="Authorised SAP Training Partner · Call now" />,
    ["whoosh"],
  );
  b.e.outroAt = b.t;
  const end = b.t;
  b.e.music = [
    [0, 0.2],
    [4.0, 0.14],
    [16.3, 0.14],
    [16.5, 0.42],
    [19.5, 0.42],
    [19.8, 0.14],
    [end - 3.4, 0.14],
    [end - 3.1, 0.4],
    [end - 0.3, 0.3],
    [end + 0.4, 0.0],
  ];
  return b.e;
};

/* ------------------------------------------------------------------ */

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { anton, poppins } from "./theme";

const HookTitle: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const c = spring({ frame: frame - 8, fps, config: { damping: 12, stiffness: 160 } });
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 250, opacity: out }}>
      <div
        style={{
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 44,
          color: C.white,
          letterSpacing: 2,
          textShadow: "0 4px 20px rgba(0,0,0,0.8)",
          transform: `translateY(${interpolate(a, [0, 1], [-40, 0])}px)`,
          opacity: a,
        }}
      >
        {top}
      </div>
      <div
        style={{
          marginTop: 10,
          background: C.red,
          padding: "6px 22px",
          fontFamily: anton,
          fontSize: 62,
          color: C.white,
          transform: `scale(${c})`,
          boxShadow: "0 10px 40px rgba(227,20,27,0.6)",
        }}
      >
        {bottom}
      </div>
    </AbsoluteFill>
  );
};
