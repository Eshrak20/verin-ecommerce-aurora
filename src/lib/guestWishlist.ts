import type { ProductDetails } from "@/types";
import type { GuestWishlistItem } from "@/redux/slices/wishlist.slice";

export const GUEST_WISHLIST_KEY = "guest_wishlist";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isGuestWishlistItem = (value: unknown): value is GuestWishlistItem =>
  isRecord(value) &&
  typeof value.id === "number" &&
  typeof value.slug === "string" &&
  typeof value.name === "string";

export const getGuestWishlist = (): GuestWishlistItem[] => {
  if (typeof window === "undefined") return [];

  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(GUEST_WISHLIST_KEY) ?? "[]",
    );

    if (!Array.isArray(parsed)) return [];

    const unique = new Map<number, GuestWishlistItem>();
    parsed.filter(isGuestWishlistItem).forEach((item) => unique.set(item.id, item));
    return [...unique.values()];
  } catch {
    return [];
  }
};

export const saveGuestWishlist = (items: GuestWishlistItem[]) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // Storage can be unavailable or full. The in-memory Redux state remains usable.
  }
};

export const guestWishlistItemFromProduct = (
  product: ProductDetails,
): GuestWishlistItem => {
  const variant = product.variants[0];

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    image: variant?.images[0] ?? "",
    category_name: product.category_name,
    subcategory_name: product.subcategory_name,
    brand_name: product.brand_name,
    sku: variant?.sku ?? "",
    unit: variant?.unit ?? "",
    avg_rating: 0,
    available_stock: variant?.available_stock ?? 0,
    total_review: 0,
    price: variant?.price ?? 0,
    regular_sale_price: variant?.regular_sale_price ?? variant?.price ?? 0,
    sale_price: variant?.sale_price ?? variant?.price ?? 0,
    discount_percentage: variant?.discount_percentage ?? 0,
    is_flash_sale: variant?.is_flash_sale ?? false,
    flash_sale_name: variant?.flash_sale_name ?? null,
    flash_sale_starts_at: variant?.flash_sale_starts_at ?? null,
    flash_sale_ends_at: variant?.flash_sale_ends_at ?? null,
    flash_sale_quantity_limit: variant?.flash_sale_quantity_limit ?? null,
    flash_sale_sold_quantity: variant?.flash_sale_sold_quantity ?? null,
    flash_sale_remaining_quantity: variant?.flash_sale_remaining_quantity ?? null,
  };
};
