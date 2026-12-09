import { continueRender, delayRender, staticFile } from "remotion";

/* Fonts are bundled locally (public/fonts) so renders never depend on the network. */
const faces: [string, string, string][] = [
  ["Poppins", "500", "Poppins-500.woff2"],
  ["Poppins", "600", "Poppins-600.woff2"],
  ["Poppins", "700", "Poppins-700.woff2"],
  ["Poppins", "800", "Poppins-800.woff2"],
  ["Poppins", "900", "Poppins-900.woff2"],
  ["Anton", "400", "Anton-400.woff2"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading local fonts");
  Promise.all(
    faces.map(([family, weight, file]) => {
      const f = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, { weight });
      return f.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}

export const poppins = "Poppins, sans-serif";
export const anton = "Anton, Impact, sans-serif";

export const C = {
  red: "#E3141B",
  redDeep: "#B00010",
  blue: "#0B3F8C",
  navy: "#061C44",
  gold: "#FFC531",
  white: "#FFFFFF",
  ink: "#0A0A0A",
};

export const FPS = 30;
export const W = 720;
export const H = 1280;
export const s = (sec: number) => Math.round(sec * FPS);
