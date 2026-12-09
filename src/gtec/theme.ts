import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMalayalam } from "@remotion/google-fonts/NotoSansMalayalam";

export const poppins = loadPoppins("normal", {
  weights: ["500", "600", "700", "800", "900"],
  subsets: ["latin"],
}).fontFamily;
export const anton = loadAnton("normal", { subsets: ["latin"] }).fontFamily;
export const malayalam = loadMalayalam("normal", {
  weights: ["600", "800"],
  subsets: ["malayalam"],
}).fontFamily;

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
