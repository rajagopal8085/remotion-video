// Testimonial edit data: clip order, trims (seconds), captions and on-screen graphics.
// Caption times are relative to the start of the trimmed clip.

export const FPS = 30;

export type Caption = {
  from: number;
  to: number;
  ml: string; // Malayalam (spoken)
  en?: string; // English subtitle
};

export type Overlay =
  | { kind: "headline"; from: number; to: number; kicker?: string; text: string; accent?: string }
  | { kind: "chips"; from: number; to: number; title?: string; items: string[]; stagger?: number }
  | { kind: "lowerThird"; from: number; to: number; name: string; role: string }
  | { kind: "info"; from: number; to: number; rows: { icon: string; text: string }[] }
  | { kind: "bigWord"; from: number; to: number; text: string; sub?: string };

export type Clip = {
  id: string; // file id in public/fg and public/audio
  trimIn: number;
  trimOut: number;
  bottom: number; // lowest matte row in 720x1280 source (table line)
  zoom: number; // punch-in scale to hide jump cuts
  captions: Caption[];
  overlays: Overlay[];
};

export const STUDENT_NAME = "Manu Mohan";
export const STUDENT_ROLE = "Data Analytics • G-TEC Education";

export const CLIPS: Clip[] = [
  // HOOK — flash-forward to the result
  {
    id: "151657",
    trimIn: 0,
    trimOut: 3.0,
    bottom: 1197,
    zoom: 1.12,
    captions: [
      {
        from: 0,
        to: 3.0,
        ml: "ഒരു ഡാറ്റ അനലിസ്റ്റ് ആയി കരിയർ തുടങ്ങാൻ ഞാൻ റെഡിയാണ്!",
        en: "I'm ready to start my career as a Data Analyst!",
      },
    ],
    overlays: [
      { kind: "headline", from: 0.1, to: 3.0, kicker: "FROM FRESHER", text: "TO DATA ANALYST", accent: "#E21B2D" },
    ],
  },
  {
    id: "145416",
    trimIn: 0,
    trimOut: 7.3,
    bottom: 1043,
    zoom: 1.0,
    captions: [
      { from: 0, to: 1.85, ml: "ഹായ്, ഞാൻ മനു മോഹൻ", en: "Hi, I'm Manu Mohan" },
      { from: 2.25, to: 4.8, ml: "ഡിഗ്രി കഴിഞ്ഞപ്പോൾ കയ്യിൽ ഒരു സർട്ടിഫിക്കറ്റ് മാത്രം", en: "After my degree, all I had was a certificate" },
      { from: 4.8, to: 7.3, ml: "ജോലിക്ക് വേണ്ട സ്കിൽസ് ഒന്നും ഇല്ലായിരുന്നു", en: "I had none of the skills a job needs" },
    ],
    overlays: [
      { kind: "lowerThird", from: 0.1, to: 2.4, name: STUDENT_NAME, role: STUDENT_ROLE },
      { kind: "chips", from: 2.6, to: 7.3, title: "BEFORE G-TEC", items: ["🎓  Only a degree certificate", "✖  No job-ready skills"], stagger: 1.6 },
    ],
  },
  {
    id: "145713",
    trimIn: 0,
    trimOut: 10.0,
    bottom: 1066,
    zoom: 1.12,
    captions: [
      { from: 0, to: 2.1, ml: "ഒരു ഫ്രഷർ ആയതുകൊണ്ട്", en: "Being a fresher," },
      { from: 2.1, to: 4.3, ml: "ഏത് ഫീൽഡ് എടുക്കണം എന്ന് കൺഫ്യൂഷൻ ആയിരുന്നു", en: "I was confused about which field to choose" },
      { from: 4.3, to: 7.0, ml: "ഡാറ്റ അനലിറ്റിക്സിന് നല്ല ഡിമാൻഡ് ഉണ്ടെന്ന് അറിഞ്ഞു", en: "Then I learned Data Analytics is in high demand" },
      { from: 7.0, to: 10.0, ml: "ജി-ടെക്കിൽ വിളിച്ച് അന്വേഷിച്ച് ഇവിടെ ജോയിൻ ചെയ്തു", en: "So I called G-TEC and joined here" },
    ],
    overlays: [
      { kind: "bigWord", from: 0.2, to: 4.2, text: "CONFUSED?", sub: "Which career to choose…" },
      { kind: "headline", from: 4.4, to: 7.0, kicker: "HIGH DEMAND", text: "DATA ANALYTICS", accent: "#E21B2D" },
      { kind: "headline", from: 7.1, to: 10.0, kicker: "JOINED", text: "G-TEC EDUCATION", accent: "#1F4FB8" },
    ],
  },
  {
    id: "150017",
    trimIn: 0,
    trimOut: 4.0,
    bottom: 1069,
    zoom: 1.0,
    captions: [
      { from: 0, to: 2.4, ml: "Advanced Excel, SQL, Power BI", en: "" },
      { from: 2.4, to: 4.0, ml: "ഇതെല്ലാം സ്റ്റെപ് ബൈ സ്റ്റെപ് പഠിച്ചു", en: "Learned it all, step by step" },
    ],
    overlays: [
      { kind: "chips", from: 0.0, to: 4.0, title: "SKILLS LEARNED", items: ["📊  Advanced Excel", "🗄  SQL", "📈  Power BI"], stagger: 0.7 },
    ],
  },
  {
    id: "150158",
    trimIn: 0.85,
    trimOut: 7.75,
    bottom: 1098,
    zoom: 1.12,
    captions: [
      { from: 0.1, to: 3.2, ml: "ഓരോ മോഡ്യൂളിലും റിയൽ ഡാറ്റ വെച്ച് ലൈവ് പ്രോജക്ട്സ് ചെയ്തു", en: "Live projects with real data in every module" },
      { from: 3.2, to: 6.9, ml: "ഇന്റർവ്യൂവിൽ കാണിക്കാൻ പ്രോജക്ട്സും സർട്ടിഫിക്കറ്റ്സും ഉണ്ട്", en: "Now I have projects & certificates to show in interviews" },
    ],
    overlays: [
      { kind: "headline", from: 0.1, to: 3.2, kicker: "REAL DATA", text: "LIVE PROJECTS", accent: "#E21B2D" },
      { kind: "chips", from: 3.3, to: 6.9, title: "INTERVIEW READY", items: ["✔  Projects portfolio", "✔  Certificates"], stagger: 0.8 },
    ],
  },
  {
    id: "150413",
    trimIn: 0,
    trimOut: 4.4,
    bottom: 1072,
    zoom: 1.0,
    captions: [
      { from: 0, to: 3.1, ml: "ക്ലാസ്സിൽ എന്ത് ഡൗട്ട് വന്നാലും അപ്പോൾ തന്നെ ക്ലിയർ ചെയ്യാൻ", en: "Any doubt in class was cleared right away" },
      { from: 3.1, to: 4.4, ml: "ട്രെയിനേഴ്സ് ഉണ്ടായിരുന്നു", en: "— trainers were always available" },
    ],
    overlays: [
      { kind: "headline", from: 0.1, to: 4.4, kicker: "DOUBTS CLEARED", text: "INSTANTLY", accent: "#E21B2D" },
    ],
  },
  {
    id: "151108",
    trimIn: 0,
    trimOut: 7.2,
    bottom: 1098,
    zoom: 1.12,
    captions: [
      { from: 0, to: 3.6, ml: "ഇന്റർവ്യൂവിന് ആവശ്യമായ പോർട്ട്ഫോളിയോ ക്രിയേഷൻ ക്ലാസ്സുകളും", en: "Portfolio creation classes for interviews" },
      { from: 3.6, to: 7.2, ml: "LinkedIn ഒപ്റ്റിമൈസേഷനും ഇവിടെ നിന്ന് കിട്ടി", en: "and LinkedIn optimization — I got it all here" },
    ],
    overlays: [
      { kind: "chips", from: 0.1, to: 7.2, title: "CAREER TOOLKIT", items: ["💼  Portfolio Creation", "in  LinkedIn Optimization"], stagger: 3.4 },
    ],
  },
  {
    id: "151610",
    trimIn: 0,
    trimOut: 6.45,
    bottom: 1125,
    zoom: 1.0,
    captions: [
      { from: 0, to: 2.2, ml: "പ്ലേസ്മെന്റ് ടീമിന്റെ സപ്പോർട്ടോടെ", en: "With the placement team's support" },
      { from: 2.4, to: 3.65, ml: "റെസ്യൂമെ റെഡിയാക്കി", en: "my resume is ready" },
      { from: 3.7, to: 6.45, ml: "മോക്ക് ഇന്റർവ്യൂസ് ചെയ്ത് ജോലിക്കായി തയ്യാറെടുക്കുന്നു", en: "mock interviews done — preparing for my job" },
    ],
    overlays: [
      { kind: "chips", from: 0.1, to: 6.45, title: "PLACEMENT SUPPORT", items: ["✔  Resume ready", "✔  Mock interviews", "✔  Job ready"], stagger: 1.7 },
    ],
  },
  {
    id: "151745",
    trimIn: 0,
    trimOut: 3.75,
    bottom: 1128,
    zoom: 1.12,
    captions: [
      { from: 0, to: 2.05, ml: "അതിനുമുമ്പ് ഒരു വലിയ ദിവസം വരുന്നുണ്ട്", en: "But before that, a big day is coming" },
      { from: 2.2, to: 3.75, ml: "GCON 2026!", en: "" },
    ],
    overlays: [
      { kind: "bigWord", from: 0.1, to: 2.15, text: "A BIG DAY", sub: "is coming…" },
      { kind: "bigWord", from: 2.2, to: 3.75, text: "GCON 2026", sub: "CELEBRATING THE SUCCESS" },
    ],
  },
  {
    id: "151902",
    trimIn: 0,
    trimOut: 3.75,
    bottom: 1091,
    zoom: 1.0,
    captions: [
      { from: 0, to: 1.5, ml: "Calicut Trade Centre-ൽ", en: "At Calicut Trade Centre" },
      { from: 1.5, to: 3.75, ml: "പതിനായിരത്തോളം പേരോടൊപ്പം എന്റെ കോൺവൊക്കേഷൻ", en: "my convocation, with thousands of graduates" },
    ],
    overlays: [
      {
        kind: "info",
        from: 0.0,
        to: 3.75,
        rows: [
          { icon: "📅", text: "14 DECEMBER 2026" },
          { icon: "⏰", text: "9:00 AM ONWARDS" },
          { icon: "📍", text: "CALICUT TRADE CENTRE" },
        ],
      },
    ],
  },
  {
    id: "152236",
    trimIn: 0,
    trimOut: 5.0,
    bottom: 1112,
    zoom: 1.12,
    captions: [
      { from: 0, to: 2.7, ml: "എന്റെ വീട്ടുകാരും ട്രെയിനേഴ്സും ആ നിമിഷം കാണാനുണ്ടാവും", en: "My family and trainers will be there for that moment" },
      { from: 2.7, to: 5.0, ml: "See you at GCON 2026!", en: "" },
    ],
    overlays: [
      { kind: "bigWord", from: 2.7, to: 5.0, text: "SEE YOU THERE!", sub: "GCON 2026 • 14 DEC" },
    ],
  },
];

export const OUTRO_SECONDS = 5.0; // end card taken from the GCON promo
export const OUTRO_SOURCE_FROM = 33.05; // seconds into gcon.mp4

export const clipFrames = (c: Clip) => Math.round((c.trimOut - c.trimIn) * FPS);
export const BODY_FRAMES = CLIPS.reduce((a, c) => a + clipFrames(c), 0);
export const TOTAL_FRAMES = BODY_FRAMES + Math.round(OUTRO_SECONDS * FPS);
