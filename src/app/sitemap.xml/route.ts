import { SITE, sitemapIndex, xmlResponse } from "@/lib/sitemapUtils";
export const dynamic = "force-dynamic";
export async function GET() {
  return xmlResponse(
    sitemapIndex([`${SITE}/pages-sitemap.xml`, `${SITE}/category-sitemap.xml`, `${SITE}/product-sitemap.xml`])
  );
}
