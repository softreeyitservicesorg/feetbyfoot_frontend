"use client";

import { CartBasketIcon } from "@/icons/CartBasketIcon";
import Link from "next/link";
import { useAppDispatch } from "@/store/hooks";
import { addToCartAsync } from "@/store/slices/cart.slice";
import { toSlug } from "@/lib/slugConverter";
import { openCart } from "@/store/slices/ui.slice";
import SizeSelector from "@/app/(public)/[category]/[product-slug]/[id]/components/SizeSelector";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import { wishlistService } from "@/domain/application/services/wishlist.service";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";

import { formatImageUrl } from "@/lib/imageUrlFormatter";

function isXmasSeason() {
  const n = new Date();
  const mo = n.getMonth();
  const d = n.getDate();
  return (mo === 11 && d >= 10) || (mo === 0 && d <= 5);
}

const COLOR_CSS_MAP: Record<string, string> = {
  Mint: "#98FF98",
  Peach: "#FFDAB9",
  Charcoal: "#36454F",
  Bronze: "#CD7F32",
  Mustard: "#FFDB58",
  Cream: "#FFFDD0",
};

function colorToCss(name: string | undefined | null): string {
  if (!name || name === "Default") return "transparent";
  if (name.toLowerCase() === "multicolor")
    return "conic-gradient(#ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7, #ef4444)";
  return COLOR_CSS_MAP[name] ?? name.toLowerCase();
}

function ProductCard({
  id,
  imageSrc,
  hoverImageSrc,
  altText,
  categories,
  title,
  originalPrice,
  discountedPrice,
  size,
  home,
  wishlist,
  wishlistSelect,
  onWishlistChange,
  isBestseller,
  xmasOffer,
}: {
  home?: boolean;
  wishlist?: boolean;
  isBestseller?: boolean;
  xmasOffer?: boolean;
  id: string;
  imageSrc: string;
  hoverImageSrc?: string;
  size: {
    _id?: string;
    size: string;
    quantity: number;
    isActive: boolean;
    color?: string;
  }[];
  altText: string;
  categories: string;
  title: string;
  originalPrice: string;
  discountedPrice: string;
  wishlistSelect?: boolean;
  onWishlistChange?: (id: string, removed: boolean) => void;
}) {
  const original = parseFloat(originalPrice);
  const discounted = parseFloat(discountedPrice);
  const discountPercentage = original > 0 && original > discounted
    ? Math.round(((original - discounted) / original) * 100)
    : 0;

  const colors = [...new Set(size.map((s) => s.color).filter((c) => c && c !== "Default"))] as string[];

  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0] ?? null);
  // If exactly one size is purchasable for the color, pre-select it
  const autoSize = (color: string | null): string | null => {
    const list = size.filter(
      (s) => (!color || s.color === color) && s.isActive && s.quantity > 0
    );
    return list.length === 1 ? list[0].size : null;
  };
  const [selectedSize, setSelectedSize] = useState<string | null>(() =>
    autoSize(colors[0] ?? null)
  );
  const [error, setError] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(wishlistSelect ?? false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const filteredSizes = selectedColor
    ? size.filter((s) => s.color === selectedColor)
    : size;

  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const handleColor = (color: string) => {
    setSelectedColor(color);
    setSelectedSize(autoSize(color));
    setError("");
  };

  const handleSize = (e: string) => {
    setSelectedSize(e);
    setError("");
  };

  const [loading, setLoading] = useState(false);

  const handleCart = async () => {
    if (!session?.accessToken) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (size.length > 0 && !selectedSize) {
      setError("Size not selected");
      return;
    }

    try {
      setLoading(true);
      await dispatch(
        addToCartAsync({
          id,
          name: title,
          price: discountedPrice,
          image: imageSrc,
          size: selectedSize ?? undefined,
          color: selectedColor ?? undefined,
          quantity: 1,
        })
      ).unwrap();

      setSelectedSize(autoSize(selectedColor));
      dispatch(openCart());
    } catch (err: any) {
      setError(err.message || "Failed to add to cart");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- WISHLIST TOGGLE ---------------- */
  const handleWishlist = async () => {
    if (!session?.accessToken) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    try {
      setWishlistLoading(true);

      if (isWishlisted) {
        await wishlistService.removeFromWishlist(id);
        setIsWishlisted(false);
        toast.success("Removed from wishlist");
        onWishlistChange?.(id, true);
      } else {
        await wishlistService.addToWishlist({ productId: id });
        setIsWishlisted(true);
        toast.success("Added to wishlist");
        onWishlistChange?.(id, false);
      }
    } catch {
      toast.error("Wishlist action failed");
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    setIsWishlisted(wishlistSelect ?? false);
  }, [wishlistSelect]);

  const categorySlug = toSlug(categories) || "products";
  const productHref = `/${categorySlug}/${toSlug(title)}/${id}`;

  return (
    <div className="rounded-lg sm:rounded-xl bg-white border border-gray-200 p-2 sm:p-3 relative h-full flex flex-col">
      {/* Wishlist Icon */}
      {wishlist &&
        <button
          onClick={handleWishlist}
          disabled={wishlistLoading}
          className="absolute top-2 sm:top-3 md:top-4 right-2 sm:right-3 md:right-4 z-10 bg-white/90 p-1.5 sm:p-2 rounded-full shadow-md hover:scale-110 transition"
        >
          <Heart
            size={16}
            className={`sm:w-[18px] sm:h-[18px] transition ${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500"}`}
          />
        </button>
      }

      <Link
        href={productHref}
        className="group relative block aspect-[3/4] sm:aspect-[4/5] w-full shrink-0 overflow-hidden rounded-md sm:rounded-lg bg-gray-50 outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
        title={title}
      >
        {(isBestseller || discountPercentage > 0) && (
          <div className="absolute left-2 top-2 z-10 flex flex-col gap-1">
            {isBestseller && (
              <span className="rounded bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Bestseller</span>
            )}
            {discountPercentage > 0 && (
              <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white">{discountPercentage}% OFF</span>
            )}
          </div>
        )}
        {(xmasOffer ?? isXmasSeason()) && (
          <span className="absolute left-2 bottom-2 z-10 rounded bg-[#b3122b] px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-white shadow">
            🎄 Christmas Offer
          </span>
        )}
        {!imgError && imageSrc ? (
          <>
            <Image
              src={formatImageUrl(imageSrc)}
              alt={altText || title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={() => setImgError(true)}
              className={`object-cover object-center transition-opacity duration-500 ease-out ${hoverImageSrc ? "group-hover:opacity-0" : ""}`}
            />
            {hoverImageSrc && (
              <Image
                src={formatImageUrl(hoverImageSrc)}
                alt={`${altText || title} hover`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover object-center opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-[10px] sm:text-xs text-center px-2">
            {altText}
          </div>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-0 pt-2 sm:pt-3">
        <p className="text-[11px] sm:text-xs text-gray-500 uppercase tracking-widest line-clamp-1 text-center">
          {categories}
        </p>

        <Link
          href={productHref}
          className="no-underline hover:underline text-black"
          title={title}
        >
          <h3 className="font-normal text-sm sm:text-base lg:text-lg tracking-wide text-center leading-snug mt-1 line-clamp-2">
            {title}
          </h3>
        </Link>

        <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-2 flex-wrap">
          <span className="line-through text-gray-400 text-xs sm:text-sm tracking-wide">
            ₹{originalPrice}
          </span>
          <span className="text-green-600 font-semibold text-sm sm:text-lg tracking-wide">
            ₹{discountedPrice}
          </span>
          {discountPercentage > 0 && (
            <span className="text-red-500 font-bold text-xs sm:text-sm">
              {discountPercentage}% OFF
            </span>
          )}
        </div>

        {colors.length > 0 && (
          <div className="mt-1.5 sm:mt-2">
            <p className="text-[10px] sm:text-xs font-medium mb-1 uppercase text-gray-500 text-center">
              {colors.length > 1 ? "SELECT COLOR" : "COLOR"}
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  title={color}
                  disabled={colors.length === 1}
                  onClick={() => handleColor(color)}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border transition-all ${selectedColor === color
                    ? "border-black scale-110"
                    : "border-gray-200 hover:border-gray-400"
                    }`}
                  style={{ background: colorToCss(color) }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="mt-1.5 sm:mt-2">
          <SizeSelector
            sizes={(size.length > 0 ? filteredSizes : [{ size: "FREE", quantity: 1, isActive: true, color: "" }]) as any}
            selectedSize={size.length > 0 ? selectedSize : "FREE"}
            onSelectSize={handleSize}
          />
        </div>

        <span className="text-red-500 text-[10px] sm:text-xs md:text-sm mt-1">{error}</span>

        <div className="mt-auto pt-1.5 sm:pt-2">
          <button
            className="w-full bg-black text-white py-1 sm:py-1.5 rounded-md hover:bg-gray-800 flex items-center justify-center gap-1.5 sm:gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed text-[10px] sm:text-xs transition-colors"
            onClick={handleCart}
            disabled={loading}
          >
            <CartBasketIcon
              width={12}
              height={14}
              className="sm:w-[13px] sm:h-[15px]"
              fill="#fff"
            />
            <span>{loading ? "ADDING..." : "ADD TO CART"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;