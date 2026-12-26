import { cache } from "react";
import Link from "next/link";
import { productService } from "@/domain/application/services/product.service";
import ProductCard from "../ui/ProductCard";
import FadeIn from "../ui/FadeIn";
import BestSellingSlider from "./BestSellingSlider";

const getSocksProducts = cache(async () => {
  const menu: any = await productService.getMegaMenu();
  const ids = new Set<string>();
  for (const g of menu?.groups ?? [])
    for (const c of g.categories ?? [])
      if (String(c.name).trim().toLowerCase() === "socks") ids.add(String(c.id));
  if (ids.size === 0) return [];

  const res = await productService.getPublicProducts({
    categories: Array.from(ids),
    page: 1,
    limit: 24,
  });
  const raw = res?.products ?? [];

  const sorted = [...raw].sort((x: any, y: any) => {
    const fx = x.isFeatured ? 1 : 0;
    const fy = y.isFeatured ? 1 : 0;
    if (fx !== fy) return fy - fx;
    return new Date(y.createdAt ?? 0).getTime() - new Date(x.createdAt ?? 0).getTime();
  });
  return sorted.slice(0, 8);
});

export default async function SocksSection() {
  let products: any[] = [];
  try {
    products = await getSocksProducts();
  } catch {
    products = [];
  }
  if (!products.length) return null;
  const _n = new Date();
  const isXmas = (_n.getMonth() === 11 && _n.getDate() >= 10) || (_n.getMonth() === 0 && _n.getDate() <= 5);

  return (
    <section className="flex flex-col gap-6 sm:gap-8 py-8 sm:py-10 md:py-12 border-t border-gray-100">
      <FadeIn direction="up" className="text-center">
        <h2 className="inline-block bg-yellow-400 px-4 sm:px-6 py-1.5 sm:py-2 text-2xl sm:text-3xl md:text-4xl font-bold">
          SOCKS
        </h2>
        <p className="mt-2 text-sm sm:text-base text-gray-600">
          Comfortable, breathable socks for every day
        </p>
        <Link
          href="/shop"
          className="mt-3 inline-block border border-gray-800 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide hover:bg-gray-800 hover:text-white transition-colors"
        >
          View All
        </Link>
      </FadeIn>

      <BestSellingSlider>
        {products.map((product, index) => (
          <FadeIn
            key={product._id}
            direction="up"
            delay={index * 100}
            className="w-[160px] sm:w-[200px] md:w-[240px] shrink-0 snap-start"
          >
            <ProductCard
              id={product._id}
              home
              isBestseller={product.isBestseller}
              xmasOffer={isXmas}
              wishlist
              size={product.sizes}
              imageSrc={product.imageUrls?.[0] ?? "/placeholder.png"}
              hoverImageSrc={product.imageUrls?.[1]}
              altText={product.name}
              categories={product.tags?.length ? product.tags.join(", ") : product.brand || "Socks"}
              title={product.name}
              originalPrice={product.price?.toFixed(2) ?? "0.00"}
              discountedPrice={product.salePrice?.toFixed(2) ?? "0.00"}
            />
          </FadeIn>
        ))}
      </BestSellingSlider>
    </section>
  );
}
