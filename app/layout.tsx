import GrainFlight from "@/components/flight";
import type { Metadata, Viewport } from "next";
import { SITE } from "@/content/site";
import "./globals.css";
import Cursor from "@/components/cursor";
import ScrollIndicator from "@/components/scroll";
import Loader from "@/components/loader";
import SmoothScroll from "@/components/smooth-scroll";
import PaperFold from "@/components/paper";
import GrainField from "@/components/grain";
import Safe from "@/components/safe/Safe";
import { grotesk } from "./fonts";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: `${SITE.name} · ${SITE.title}`,
  description: SITE.description,
  openGraph: { title: `${SITE.name} · ${SITE.title}`, description: SITE.description, type: "website" },
};

function ReadyNow() {
  // if the loader itself cannot run, never keep the page hidden behind it
  if (typeof document !== "undefined") document.documentElement.classList.add("is-ready");
  return null;
}

export const viewport: Viewport = { themeColor: "#1a1922", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={grotesk.className}>
        <Safe name="SmoothScroll"><SmoothScroll /></Safe>
        <PaperFold />
        <GrainField />
        <Safe name="GrainFlight"><GrainFlight /></Safe>
        <Safe name="Loader" fallback={<ReadyNow />}><Loader /></Safe>
        <Safe name="Cursor"><Cursor /></Safe>
        <Safe name="ScrollIndicator"><ScrollIndicator /></Safe>
        {children}
      </body>
    </html>
  );
}
