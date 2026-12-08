import { continueRender, delayRender, staticFile } from "remotion";

// Fonts are bundled in public/fonts so renders work offline.
const FACES: { family: string; file: string; weight: string; unicodeRange?: string }[] = [
  { family: "Anton", file: "Anton-latin.woff2", weight: "400" },
  { family: "Montserrat", file: "Montserrat-latin.woff2", weight: "100 900" },
  { family: "Noto Sans Malayalam", file: "NotoSansMalayalam-malayalam.woff2", weight: "100 900", unicodeRange: "U+0307, U+0323, U+0951-0952, U+0964-0965, U+0D00-0D7F, U+1CDA, U+1CF2, U+200C-200D, U+25CC" },
  { family: "Noto Sans Malayalam", file: "NotoSansMalayalam-latin.woff2", weight: "100 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
];

let started = false;
export const loadLocalFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading local fonts");
  Promise.all(
    FACES.map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format("woff2")`, {
        weight: f.weight,
        ...(f.unicodeRange ? { unicodeRange: f.unicodeRange } : {}),
      });
      return face.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};

export const anton = "Anton, Impact, sans-serif";
export const montserrat = "Montserrat, Arial, sans-serif";
export const malayalam = "'Noto Sans Malayalam', sans-serif";
