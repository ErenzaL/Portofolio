import { IBM_Plex_Mono, Instrument_Sans, Noto_Sans_KR, Space_Grotesk } from "next/font/google";

export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
export const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
export const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });
/** Korean text only (lang="ko"); not preloaded. */
export const notoKr = Noto_Sans_KR({ subsets: ["latin"], variable: "--font-noto-kr", display: "swap", preload: false });

export const fontVariables = [instrument.variable, grotesk.variable, plexMono.variable, notoKr.variable].join(" ");
