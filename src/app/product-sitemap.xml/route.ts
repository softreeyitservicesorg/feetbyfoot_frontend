import { SITE, getAllProducts, getMegaMenu, toSlug, urlset, xmlResponse, Entry } from "@/lib/sitemapUtils";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const [products, menu] = await Promise.all([getAllProducts(), getMegaMenu().catch(() => null)]);
    const catName = new Map<string, string>();
    for (const g of menu?.groups ?? [])
      for (const c of g.categories ?? []) catName.set(String(c.id), String(c.name));

    const entries: Entry[] = [];
    for (const p of products) {
      if (p.isActive === false || !p._id) continue;
      const catSlug = toSlug(catName.get(String(p.categoryId ?? p.category ?? "")) ?? "") || "products";
      const slug = p.slug || toSlug(String(p.name ?? "")) || "product";
      entries.push({
        loc: `${SITE}/${catSlug}/${slug}/${p._id}`,
        lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString() : undefined,
      });
    }
    return xmlResponse(urlset(entries));
  } catch (e) {
    console.error("product-sitemap failed", e);
    return new Response("Sitemap temporarily unavailable", { status: 503 });
  }
}
