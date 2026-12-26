import { SITE, getMegaMenu, urlset, xmlResponse, Entry } from "@/lib/sitemapUtils";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const menu = await getMegaMenu();
    const seen = new Set<string>();
    const entries: Entry[] = [];
    const add = (path?: string | null) => {
      if (!path || !path.startsWith("/") || seen.has(path)) return;
      seen.add(path);
      entries.push({ loc: SITE + path });
    };
    for (const g of menu?.groups ?? []) {
      add(g.storefrontPath);
      for (const c of g.categories ?? []) {
        add(c.href);
        for (const s of c.subcategories ?? []) add(s.href);
      }
    }
    return xmlResponse(urlset(entries));
  } catch (e) {
    console.error("category-sitemap failed", e);
    return new Response("Sitemap temporarily unavailable", { status: 503 });
  }
}
