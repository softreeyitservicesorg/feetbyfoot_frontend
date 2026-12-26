"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

const GA_ID = "G-E6H685J2R9";

export default function GoogleAnalytics() {
  const pathname = usePathname();
  // Do not count admin panel visits
  if (pathname?.startsWith("/admin")) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
