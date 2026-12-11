// All job facts come from the client-supplied vacancy sheet + ALTOS poster.
// Salary is intentionally NOT shown anywhere (client instruction).
import EDITS from "./edits.json";

export const FPS = 30;

export type Cue = { s: number; e: number; en: string; ml: string };
export type Icon =
  | "pin"
  | "clock"
  | "brief"
  | "user"
  | "home"
  | "star"
  | "cap"
  | "phone";
export type Row = {
  t: number;
  icon: Icon;
  label: string;
  value: string;
  sub?: string;
  subT?: number;
  highlight?: boolean;
};
export type Vacancy = {
  no: number;
  company: string;
  initials: string;
  logo?: string;
  role?: { t: number; text: string };
  rows: Row[];
};

export type Segment =
  | { kind: "hook"; dur: number }
  | { kind: "talk"; id: string; clip: string; dur: number; cues: Cue[]; vacancy?: Vacancy; cuts?: number[] }
  | { kind: "end"; dur: number };

const sec = (s: number) => Math.round(s * FPS);

export const TOTAL_VACANCIES = 6;

const RAW: Segment[] = [
  { kind: "hook", dur: sec(2.9) },
  {
    kind: "talk",
    id: "intro",
    clip: "e/20261211_135453.mp4",
    dur: sec(12.5),
    cues: [
      { s: 0, e: 2.7, en: "Hi, I'm back after a short break.", ml: "ഹായ്, ഒരു ഗ്യാപ്പിന് ശേഷം ഞാൻ വീണ്ടും വന്നിരിക്കുകയാണ്." },
      { s: 2.7, e: 4.75, en: "Today, I have quite a few vacancies to share.", ml: "ഇന്ന് നമുക്ക് കുറച്ചധികം വേക്കൻസികൾ പറയാനുണ്ട്." },
      { s: 4.75, e: 7.5, en: "Today's vacancies are open to freshers", ml: "ഇന്നുള്ള ഈ വേക്കൻസികളിൽ ഫ്രഷേഴ്സ് ആയിട്ടുള്ള കാൻഡിഡേറ്റ്സിനും" },
      { s: 7.5, e: 10.5, en: "as well as experienced candidates.", ml: "എക്സ്പീരിയൻസ് ഉള്ള കാൻഡിഡേറ്റ്സിനും അപ്ലൈ ചെയ്യാം." },
      { s: 10.5, e: 12.5, en: "Let's see what they are.", ml: "ഏതൊക്കെയാണെന്ന് നോക്കാം." },
    ],
  },
  {
    kind: "talk",
    id: "honda",
    clip: "e/20261211_135910.mp4",
    dur: sec(10.85),
    cues: [
      { s: 0, e: 2.7, en: "The first vacancy is at a Honda showroom.", ml: "ആദ്യത്തെ വേക്കൻസി വരുന്നത് ഹോണ്ട ഷോറൂമിലേക്കാണ്." },
      { s: 2.7, e: 5.6, en: "The location is Iringole, Perumbavoor.", ml: "ലൊക്കേഷൻ വരുന്നത് പെരുമ്പാവൂർ ഇരിങ്ങോൾ." },
      { s: 5.6, e: 7.6, en: "They need candidates for two positions:", ml: "രണ്ട് പൊസിഷനുകളിലേക്കാണ് അവർക്ക് കാൻഡിഡേറ്റ്സിനെ വേണ്ടത്:" },
      { s: 7.6, e: 10.85, en: "Sales Executive and Sales Manager.", ml: "സെയിൽസ് എക്സിക്യൂട്ടീവ്, സെയിൽസ് മാനേജർ." },
    ],
    vacancy: {
      no: 1,
      company: "Honda Showroom",
      initials: "H",
      role: { t: 7.6, text: "Sales Manager · Sales Executive · Helper" },
      rows: [
        { t: 2.8, icon: "pin", label: "Location", value: "Iringole, Perumbavoor" },
        { t: 7.6, icon: "brief", label: "Positions", value: "Sales Manager", sub: "Sales Executive  •  Helper", subT: 8.4 },
      ],
    },
  },
  {
    kind: "talk",
    id: "hitech",
    clip: "e/20261211_140043.mp4",
    dur: sec(7.85),
    cues: [
      { s: 0, e: 2.95, en: "The second vacancy is at Hitech Autocare.", ml: "രണ്ടാമത്തെ വേക്കൻസി നമുക്ക് വരുന്നത് ഹൈടെക് ഓട്ടോകെയറിലേക്കാണ്." },
      { s: 2.95, e: 5.4, en: "The location is Arackappady.", ml: "അറക്കപ്പടിയാണ് ലൊക്കേഷൻ വരുന്നത്." },
      { s: 5.4, e: 7.85, en: "The requirement is for office staff.", ml: "ഓഫീസ് സ്റ്റാഫ് സെക്ഷനിലേക്കാണ് അവർക്ക് റിക്വയർമെന്റ് വരുന്നത്." },
    ],
    vacancy: {
      no: 2,
      company: "Hitech Autocare",
      initials: "HA",
      role: { t: 5.4, text: "Office Staff" },
      rows: [
        { t: 3.0, icon: "pin", label: "Location", value: "Arackappady" },
        { t: 6.0, icon: "clock", label: "Working Hours", value: "9:00 AM – 6:00 PM" },
      ],
    },
  },
  {
    kind: "talk",
    id: "megha",
    clip: "e/20261211_140243.mp4",
    dur: sec(15.8),
    cues: [
      { s: 0, e: 3.0, en: "The third vacancy is at Megha Group of Companies.", ml: "മൂന്നാമത്തെ വേക്കൻസി നമുക്ക് വരുന്നത് മേഘ ഗ്രൂപ്പ് ഓഫ് കമ്പനീസിലേക്കാണ്." },
      { s: 3.0, e: 4.3, en: "The location is Perumbavoor.", ml: "പെരുമ്പാവൂർ ആണ് ലൊക്കേഷൻ." },
      { s: 4.3, e: 7.44, en: "The vacancy is in their accounts section.", ml: "അവർക്ക് വരുന്ന വേക്കൻസി അക്കൗണ്ട്സ് സെക്ഷനിലേക്കാണ്." },
      { s: 7.44, e: 9.8, en: "A minimum of one year's experience is required.", ml: "മിനിമം ഒരു വർഷത്തെ എക്സ്പീരിയൻസ് വേണം." },
      { s: 9.8, e: 11.1, en: "They need candidates with Tally experience.", ml: "ടാലി എക്സ്പീരിയൻസ് ഉള്ള കാൻഡിഡേറ്റ്സിനെയാണ് വേണ്ടത്." },
      { s: 11.1, e: 15.8, en: "Both male and female candidates can apply.", ml: "മെയിൽ, ഫീമെയിൽ കാൻഡിഡേറ്റ്സിന് അപ്ലൈ ചെയ്യാം." },
    ],
    vacancy: {
      no: 3,
      company: "Megha Group of Companies",
      initials: "MG",
      role: { t: 4.3, text: "Accountant" },
      rows: [
        { t: 3.0, icon: "pin", label: "Location", value: "Perumbavoor" },
        { t: 7.44, icon: "star", label: "Experience", value: "Minimum 1 year in Tally" },
        { t: 11.1, icon: "user", label: "Gender", value: "Male / Female" },
        { t: 13.0, icon: "clock", label: "Working Hours", value: "9:30 AM – 5:30 PM" },
      ],
    },
  },
  {
    kind: "talk",
    id: "altos",
    clip: "e/20261211_140450.mp4",
    dur: sec(12.6),
    cues: [
      { s: 0, e: 3.1, en: "The fourth vacancy is at Infopark.", ml: "നാലാമത്തെ വേക്കൻസി നമുക്ക് വരുന്നത് ഇൻഫോപാർക്കിലേക്കാണ്." },
      { s: 3.1, e: 5.15, en: "It's a work-from-home vacancy.", ml: "അതൊരു വർക്ക് ഫ്രം ഹോം വേക്കൻസിയാണ്." },
      { s: 5.15, e: 8.2, en: "They need candidates who know AI and ML.", ml: "AI ആൻഡ് ML അറിയാവുന്ന കാൻഡിഡേറ്റ്സിനെയാണ് ആവശ്യം." },
      { s: 8.2, e: 12.6, en: "They want candidates with 6 months' experience or more.", ml: "മിനിമം 6 മാസവും അതിനു മുകളിലും എക്സ്പീരിയൻസ് ഉള്ളവരെയാണ് അവർ നോക്കുന്നത്." },
    ],
    vacancy: {
      no: 4,
      company: "ALTOS Technologies",
      initials: "AT",
      logo: "altos_logo.png",
      role: { t: 5.15, text: "AI & ML Developer" },
      rows: [
        { t: 2.1, icon: "pin", label: "Location", value: "Infopark, Kochi" },
        { t: 3.1, icon: "home", label: "Work Mode", value: "Work From Home", highlight: true },
        { t: 8.2, icon: "star", label: "Experience", value: "6 months to 1 year" },
        { t: 10.3, icon: "cap", label: "Requirement", value: "Experience in AI is mandatory" },
      ],
    },
  },
  {
    kind: "talk",
    id: "sineway",
    clip: "e/20261211_140819.mp4",
    dur: sec(7.45),
    cues: [
      { s: 0, e: 3.6, en: "The fifth vacancy is at Sineway Solar Private Limited.", ml: "അഞ്ചാമത്തെ വേക്കൻസി വരുന്നത് സൈൻവേ സോളാർ പ്രൈവറ്റ് ലിമിറ്റഡിലേക്കാണ്." },
      { s: 3.6, e: 5.4, en: "The location is Kalady.", ml: "കാലടിയാണ് ലൊക്കേഷൻ വരുന്നത്." },
      { s: 5.4, e: 7.45, en: "The vacancy is in the accounts section.", ml: "അക്കൗണ്ട്സ് സെക്ഷനിലേക്കാണ് വേക്കൻസി." },
    ],
    vacancy: {
      no: 5,
      company: "Sineway Solar Pvt. Ltd.",
      initials: "SS",
      role: { t: 5.4, text: "Accountant" },
      rows: [
        { t: 3.6, icon: "pin", label: "Location", value: "Kalady" },
        { t: 6.0, icon: "clock", label: "Working Hours", value: "9:30 AM – 5:30 PM" },
      ],
    },
  },
  {
    kind: "talk",
    id: "premium",
    clip: "e/20261211_141413.mp4",
    dur: sec(19.45),
    cues: [
      { s: 0, e: 3.4, en: "Our last vacancy is at Premium Techno Lab Institute.", ml: "നമ്മുടെ ലാസ്റ്റ് വേക്കൻസി വരുന്നത് പ്രീമിയം ടെക്നോ ലാബ് ഇൻസ്റ്റിറ്റ്യൂട്ടിലേക്കാണ്." },
      { s: 3.4, e: 4.4, en: "The location is Perumbavoor.", ml: "പെരുമ്പാവൂർ ആണ് ലൊക്കേഷൻ." },
      { s: 4.4, e: 7.3, en: "They have vacancies for two positions:", ml: "അവർക്ക് രണ്ട് പൊസിഷനുകളിലേക്കാണ് വേക്കൻസി വരുന്നത്." },
      { s: 7.3, e: 9.2, en: "one at Software Administration level", ml: "ഒന്ന് സോഫ്റ്റ്‌വെയർ അഡ്മിനിസ്ട്രേഷൻ ലെവലിലേക്കും" },
      { s: 9.2, e: 11.3, en: "and one at Accounting level.", ml: "ഒന്ന് അക്കൗണ്ടിംഗ് ലെവലിലേക്കും." },
      { s: 11.3, e: 12.7, en: "For Software Administration,", ml: "സോഫ്റ്റ്‌വെയർ അഡ്മിനിസ്ട്രേഷൻ ലെവലിലേക്ക്" },
      { s: 12.7, e: 15.45, en: "they want candidates with at least 1 year of experience.", ml: "മിനിമം ഒരു വർഷം എക്സ്പീരിയൻസ് ഉള്ള കാൻഡിഡേറ്റ്സിനെയാണ് അവർ നോക്കുന്നത്." },
      { s: 15.45, e: 19.45, en: "For accounts, they prefer candidates who know Tally.", ml: "അക്കൗണ്ട്സ് സെക്ഷനിലേക്ക് ടാലി അറിയാവുന്ന കാൻഡിഡേറ്റ്സിനെയാണ് പ്രിഫർ ചെയ്യുന്നത്." },
    ],
    vacancy: {
      no: 6,
      company: "Premium Techno Lab Institute",
      initials: "PT",
      role: { t: 4.4, text: "2 Positions Open" },
      rows: [
        { t: 3.4, icon: "pin", label: "Location", value: "Near M.C. Road, Perumbavoor", sub: "Near Bethel Suloko Orthodox Syrian Church", subT: 3.4 },
        { t: 7.3, icon: "brief", label: "Position 1", value: "Software Administrator", sub: "Min. 1 year experience  •  DCA or equivalent", subT: 11.3 },
        { t: 9.2, icon: "brief", label: "Position 2", value: "Accountant", sub: "Knowledge of Tally & GST", subT: 15.45 },
        { t: 17.0, icon: "clock", label: "Working Hours", value: "9:00 AM – 6:00 PM" },
      ],
    },
  },
  {
    kind: "talk",
    id: "outro",
    clip: "e/20261211_141516.mp4",
    dur: sec(10.95),
    cues: [
      { s: 0, e: 4.6, en: "All these vacancies are available only through G-TEC Perumbavoor.", ml: "ഈ പറഞ്ഞ വേക്കൻസികൾ എല്ലാം തന്നെ ജി-ടെക് പെരുമ്പാവൂർ ത്രൂ മാത്രം പോകുന്ന വേക്കൻസികളാണ്." },
      { s: 4.6, e: 6.6, en: "We do all of this completely free of cost.", ml: "തികച്ചും സൗജന്യമായിട്ടാണ് നമ്മൾ ഇതെല്ലാം ചെയ്യുന്നത്." },
      { s: 6.6, e: 10.95, en: "Just send your CV to the number shown below.", ml: "അതിന് നിങ്ങൾ ചെയ്യേണ്ടത് താഴെ കാണുന്ന നമ്പറിലേക്ക് നിങ്ങളുടെ സിവി സെൻഡ് ചെയ്യുക എന്നത് മാത്രമാണ്." },
    ],
  },
  { kind: "end", dur: sec(7) },
];

// ---- retime everything onto the tightened (gap-removed, 1.12x) clips ----
type Edit = { keep: [number, number][]; speed: number; dur: number };
const remap = (e: Edit, t: number) => {
  let acc = 0;
  for (const [a, b] of e.keep) {
    if (t <= a) return acc / e.speed;
    if (t < b) return (acc + t - a) / e.speed;
    acc += b - a;
  }
  return acc / e.speed;
};
const retime = (seg: Segment): Segment => {
  if (seg.kind !== "talk") return seg;
  const key = seg.clip.split("/").pop()!.replace(".mp4", "");
  const e = (EDITS as unknown as Record<string, Edit>)[key];
  const r = (t: number) => remap(e, t);
  const end = e.dur + 0.1;
  const cuts: number[] = [];
  let acc = 0;
  e.keep.slice(0, -1).forEach(([a, b]) => {
    acc += b - a;
    cuts.push(acc / e.speed);
  });
  return {
    ...seg,
    dur: sec(end),
    cuts,
    cues: seg.cues.map((c, i) => ({
      ...c,
      s: i === 0 ? 0 : r(c.s),
      e: i === seg.cues.length - 1 ? end : r(c.e),
    })),
    vacancy: seg.vacancy
      ? {
          ...seg.vacancy,
          role: seg.vacancy.role ? { ...seg.vacancy.role, t: r(seg.vacancy.role.t) } : undefined,
          rows: seg.vacancy.rows.map((w) => ({ ...w, t: r(w.t), subT: w.subT !== undefined ? r(w.subT) : undefined })),
        }
      : undefined,
  };
};
export const RETIME = (seg: Segment, t: number) => {
  if (seg.kind !== "talk") return t;
  const key = seg.clip.split("/").pop()!.replace(".mp4", "");
  return remap((EDITS as unknown as Record<string, Edit>)[key], t);
};
export const SEGMENTS: Segment[] = RAW.map(retime);

export const PHONE = "9447169309";
export const PHONE_DISPLAY = "94471 69309";

export const TOTAL_FRAMES = SEGMENTS.reduce((a, s) => a + s.dur, 0);

export const C = {
  navy: "#0A1A4F",
  navy2: "#13287A",
  blue: "#1F3FA0",
  red: "#E3141B",
  white: "#FFFFFF",
  gold: "#FFD54A",
};
