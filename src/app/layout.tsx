import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Dancing_Script, Inter, Merriweather } from "next/font/google";
import { site } from "@/config/site";
import { DEFAULT_SHARE_IMAGE, INDEX_ROBOTS } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { ServiceWorker } from "@/components/ServiceWorker";
import { MagneticEffects } from "@/components/MagneticEffects";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Brand fonts matching the logo: bold serif wordmark + script tagline
// Only weight 700 is used; the script face is decorative (footer tagline) so it isn't preloaded
// and doesn't compete with the hero for bandwidth on slow mobile connections.
const brandSerif = Merriweather({ subsets: ["latin"], weight: "700", variable: "--font-brand-serif", display: "swap" });
const brandScript = Dancing_Script({ subsets: ["latin"], weight: "600", variable: "--font-brand-script", display: "swap", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(site.url),
    // Short brand suffix: search results cut titles at about 60 characters
    title: { default: `${site.name} — Tours, Taxis & Custom Trips`, template: `%s | ${site.shortName}` },
    description: site.description,
    // Default for public pages; admin, quote, offline and 404 pages set their own noindex
    robots: INDEX_ROBOTS,
    applicationName: site.name,
    manifest: "/site-app/manifest/",
    appleWebApp: { capable: true, title: "EcoSoul", statusBarStyle: "default" },
    formatDetection: { telephone: false },
    openGraph: { siteName: site.name, locale: site.locale, type: "website", images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: site.name }] },
    ...(s.googleVerification ? { verification: { google: s.googleVerification } } : {}),
  };
}

// Attributes injected by common browser extensions (never used by this app)
const EXTENSION_ATTRS = ["fdprocessedid", "data-new-gr-c-s-check-loaded", "data-gr-ext-installed", "cz-shortcut-listen", "data-lt-installed"];

export const viewport: Viewport = {
  themeColor: "#0b4a30",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // English at launch; architecture keeps copy in pages/DB so Hindi can be added as /hi/ routes later
    // data-scroll-behavior: keep CSS smooth scrolling for #section links, but jump instantly on page changes (Next.js 16 opt-in)
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${inter.variable} ${brandSerif.variable} ${brandScript.variable}`}>
      <body className="min-h-screen font-sans">
        {/* Some browser extensions (form fillers, password managers, Grammarly) stamp attributes such as
            `fdprocessedid` on inputs/buttons before React hydrates, causing hydration-mismatch warnings.
            Strip only those known extension attributes until hydration has finished. */}
        <Script id="strip-extension-attrs" strategy="beforeInteractive">
          {`(function(){var A=${JSON.stringify(EXTENSION_ATTRS)};function c(e){for(var i=0;i<A.length;i++){if(e.hasAttribute&&e.hasAttribute(A[i]))e.removeAttribute(A[i]);}}function all(){for(var i=0;i<A.length;i++){var n=document.querySelectorAll('['+A[i]+']');for(var j=0;j<n.length;j++)c(n[j]);}}all();var o=new MutationObserver(function(m){for(var i=0;i<m.length;i++)c(m[i].target);});o.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:A});document.addEventListener('DOMContentLoaded',all);setTimeout(function(){o.disconnect();},10000);})();`}
        </Script>
        {/* A page refresh always starts at the top. Browsers otherwise restore the old scroll position
            (or jump back to a #section from an earlier click). Back/forward keep their normal restore. */}
        <Script id="reload-to-top" strategy="beforeInteractive">
          {`(function(){try{var n=performance.getEntriesByType('navigation')[0];if(!n||n.type!=='reload')return;history.scrollRestoration='manual';if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);var top=function(){window.scrollTo(0,0)};top();addEventListener('DOMContentLoaded',top);addEventListener('load',function(){top();setTimeout(function(){history.scrollRestoration='auto'},0)})}catch(e){}})();`}
        </Script>
        {children}
        <MagneticEffects />
        <ServiceWorker />
        {/* Google Analytics / Meta Pixel load from the public site layout, only after cookie consent */}
      </body>
    </html>
  );
}
