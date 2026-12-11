import { continueRender, delayRender, staticFile } from "remotion";

export const MONT = "GtecMontserrat";
export const MAL = "GtecMalayalam";

const load = (family: string, file: string) => {
  if (typeof document === "undefined") return;
  const handle = delayRender(`font ${family}`);
  const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, {
    weight: "100 900",
    style: "normal",
  });
  face
    .load()
    .then((loaded) => {
      document.fonts.add(loaded);
      continueRender(handle);
    })
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};

load(MONT, "fonts/montserrat.woff2");
load(MAL, "fonts/noto-malayalam.woff2");
