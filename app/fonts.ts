import { Inter_Tight, Instrument_Serif, Space_Grotesk } from "next/font/google";

export const grotesk = Inter_Tight({ subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
// thin, high-contrast serif numerals for the loader
export const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap" });
// the quiet supporting line under the headline
export const sub = Space_Grotesk({ subsets: ["latin"], weight: ["400"], display: "swap" });
