import { continueRender, delayRender, staticFile } from "remotion";

export const MONT = "GtecMontserrat"; // fallback UI
export const MAL = "GtecBaloo, GtecMalayalam"; // Malayalam captions
export const UI = "GtecPoppins, GtecMontserrat";
export const DISPLAY = "GtecBebas, GtecPoppins";

const faces: [string, string, string][] = [
  ["GtecMontserrat", "fonts/montserrat.woff2", "100 900"],
  ["GtecMalayalam", "fonts/noto-malayalam.woff2", "100 900"],
  ["GtecBaloo", "fonts/baloo-ml.woff2", "400 800"],
  ["GtecBaloo", "fonts/baloo-lat.woff2", "400 800"],
  ["GtecPoppins", "fonts/poppins-600.woff2", "600"],
  ["GtecPoppins", "fonts/poppins-700.woff2", "700"],
  ["GtecPoppins", "fonts/poppins-800.woff2", "800"],
  ["GtecPoppins", "fonts/poppins-900.woff2", "900"],
  ["GtecBebas", "fonts/bebas.woff2", "400"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    faces.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight, style: "normal" });
      return face.load().then((l) => document.fonts.add(l));
    }),
  )
    .catch((e) => console.error(e))
    .finally(() => continueRender(handle));
}
