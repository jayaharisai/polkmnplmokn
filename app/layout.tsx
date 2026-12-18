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

// open the site with ?debug on a phone to print any script error on the screen
const DEBUG = `(function(){if(!/[?&]debug/.test(location.search))return;var box;function out(t){if(!box){box=document.createElement('pre');box.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:45vh;overflow:auto;margin:0;padding:8px;background:#300;color:#fff;font:11px/1.3 monospace;z-index:2147483647;white-space:pre-wrap';document.documentElement.appendChild(box)}box.textContent+=t+'\\n'}
out('viewport '+innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio+' '+navigator.userAgent.slice(0,90));
addEventListener('error',function(e){out('ERROR '+e.message+' @'+String(e.filename).split('/').pop()+':'+e.lineno)});
addEventListener('unhandledrejection',function(e){out('REJECTION '+(e.reason&&e.reason.message||e.reason))});
addEventListener('app:safe-error',function(e){out('SAFE '+e.detail)});
setTimeout(function(){out('after 6s: html class = '+document.documentElement.className+' | hero text = '+(document.querySelector('.hero-title')?'in page':'MISSING'))},6000)})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={grotesk.className}>
        <script dangerouslySetInnerHTML={{ __html: DEBUG }} />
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
