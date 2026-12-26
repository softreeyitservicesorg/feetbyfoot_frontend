import { SITE, urlset, xmlResponse } from "@/lib/sitemapUtils";
export const dynamic = "force-dynamic";
const PATHS = ["", "/shop", "/brand", "/ourstory", "/contactus", "/faqs", "/sizeguide",
  "/shippingpolicy", "/refundreturnpolicy", "/privacypolicy", "/termsandconditions"];
export async function GET() {
  return xmlResponse(urlset(PATHS.map((p) => ({ loc: SITE + p }))));
}
