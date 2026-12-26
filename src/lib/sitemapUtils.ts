export const SITE = "https://feetbyfoot.com";
const API = process.env.SITEMAP_API_BASE || "https://feetbyfoot.com/api/v1";

export type Entry = { loc: string; lastmod?: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const toSlug = (v: string) =>
  v.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

export function xmlResponse(body: string) {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

export function urlset(entries: Entry[]) {
  const items = entries
    .map((e) => `<url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
}

export function sitemapIndex(locs: string[]) {
  const now = new Date().toISOString();
  const items = locs.map((l) => `<sitemap><loc>${esc(l)}</loc><lastmod>${now}</lastmod></sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>`;
}

async function getJson(url: string): Promise<any> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

export async function getMegaMenu(): Promise<any> {
  return getJson(`${API}/products/public/mega-menu`);
}

export async function getAllProducts(): Promise<any[]> {
  const out: any[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await getJson(`${API}/products/public?page=${page}&limit=100`);
    out.push(...(data?.products ?? []));
    totalPages = Number(data?.totalPages ?? 1);
    page++;
  } while (page <= totalPages && page <= 200);
  return out;
}
