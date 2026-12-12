import type { CartItem } from "@/types/cart.types";
import type { ProductDetails, ProductDetailVariant } from "@/types";

export interface GuestCartItem {
  variant_id: number;
  quantity: number;
  slug: string;
}

const key = "verin:guest-cart";
const changed = "verin:guest-cart-changed";

export const isPositiveInteger = (value: number) =>
  Number.isSafeInteger(value) && value > 0;

export function readGuestCart(): GuestCartItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(stored)) return [];
    const seen = new Set<number>();
    return stored.filter((item): item is GuestCartItem => {
      if (!item || !isPositiveInteger(item.variant_id) ||
          !isPositiveInteger(item.quantity) || typeof item.slug !== "string" ||
          !item.slug || seen.has(item.variant_id)) return false;
      seen.add(item.variant_id);
      return true;
    });
  } catch {
    return [];
  }
}

export function updateGuestCart(update: (items: GuestCartItem[]) => GuestCartItem[]) {
  localStorage.setItem(key, JSON.stringify(update(readGuestCart())));
  window.dispatchEvent(new Event(changed));
}

export function subscribeGuestCart(listener: () => void) {
  window.addEventListener(changed, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener("storage", listener);
  };
}

export function validateQuantity(variant: ProductDetailVariant | undefined, quantity: number) {
  if (!variant || variant.available_stock <= 0) {
    throw new Error("This variant is out of stock or unavailable.");
  }
  const limit = Math.min(variant.available_stock,
    variant.flash_sale_remaining_quantity ?? Infinity);
  const minimum = variant.minimum_sale_quantity ?? 1;
  const increment = variant.sale_quantity_increment ?? 1;
  const steps = (quantity - minimum) / increment;
  if (!isPositiveInteger(quantity) || quantity < minimum || quantity > limit ||
      Math.abs(steps - Math.round(steps)) > 0.000001) {
    throw new Error(`Choose a whole quantity from ${minimum} to ${limit} in increments of ${increment}.`);
  }
}

export function describeGuestItem(item: GuestCartItem, product?: ProductDetails): CartItem {
  const variant = product?.variants.find((entry) => entry.id === item.variant_id);
  const price = Number(variant?.sale_price ?? variant?.price ?? 0);
  return {
    id: item.variant_id,
    product_name: product?.name ?? item.slug,
    variant_name: variant?.attributes.map((attribute) => attribute.value).join(", ") ?? "",
    sku: variant?.sku ?? "",
    image: variant?.images[0] ?? "",
    unit_price: price,
    quantity: item.quantity,
    subtotal: Math.round(price * item.quantity * 100) / 100,
    delivery_charge: {
      inside_dhaka: Number(product?.delivery_charge?.inside_dhaka_charge ?? 0),
      outside_dhaka: Number(product?.delivery_charge?.outside_dhaka_charge ?? 0),
    },
    product: { id: product?.id, slug: item.slug },
  };
}

export function selectedShipping(items: CartItem[], area: keyof CartItem["delivery_charge"]) {
  const products = new Map(items.map((item) => [
    item.product?.id ?? item.product_name ?? item.id, item.delivery_charge?.[area] ?? 0,
  ]));
  return [...products.values()].reduce((total, charge) => total + charge, 0);
}

export function removeGuestQuantities(purchased: Pick<GuestCartItem, "variant_id" | "quantity">[]) {
  const quantities = new Map(purchased.map((item) => [item.variant_id, item.quantity]));
  updateGuestCart((items) => items.flatMap((item) => {
    const quantity = item.quantity - (quantities.get(item.variant_id) ?? 0);
    return quantity > 0 ? [{ ...item, quantity }] : [];
  }));
}

export function addGuestItem(item: GuestCartItem, variant: ProductDetailVariant | undefined) {
  updateGuestCart((items) => {
    const existing = items.find((entry) => entry.variant_id === item.variant_id);
    const quantity = item.quantity + (existing?.quantity ?? 0);
    validateQuantity(variant, quantity);
    return existing
      ? items.map((entry) => entry.variant_id === item.variant_id ? { ...item, quantity } : entry)
      : [...items, item];
  });
}
