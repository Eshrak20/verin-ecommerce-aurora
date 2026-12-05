import ProductImage from "@/components/common/ProductImage";
import { Card } from "@/components/ui/card";
import { formatPrice, formatUrlSlug, getStorageUrl } from "@/lib/utils";
import type { ProductListProduct } from "@/types";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

interface ProductListCardProps {
  product: ProductListProduct;
}

const ProductListCard = ({ product }: ProductListCardProps) => {
  const [copied, setCopied] = useState(false);
  const variant = product.variant;
  const price = variant?.price;
  const salePrice = variant?.sale_price;
  const hasDiscount =
    price != null &&
    salePrice != null &&
    salePrice > 0 &&
    salePrice < price;
  const currentPrice =
    salePrice != null && salePrice > 0 ? salePrice : price;
  const savedAmount = hasDiscount ? price - salePrice : 0;
  const discountPercentage = hasDiscount
    ? Math.round((savedAmount / price) * 100)
    : 0;
  const imagePath = variant?.images?.find((path) => path?.trim());
  const image = getStorageUrl(imagePath);

  const handleCopySku = async () => {
    if (!variant?.sku) return;

    try {
      await navigator.clipboard.writeText(variant.sku);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const productUrl = [
    "",
    "products",
    product.category,
    product.sub_category,
    product.brand,
    product.slug,
  ]
    .filter((segment, index) => index === 0 || Boolean(segment))
    .map((segment, index) => (index === 0 ? "" : formatUrlSlug(segment)))
    .join("/");

  return (
    <Card className="group flex h-full min-w-0 flex-col gap-0 overflow-hidden rounded-3xl border border-border bg-card p-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[1.25] shrink-0 overflow-hidden border-b border-border bg-card sm:aspect-[1.4] lg:aspect-[1.5]">
        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <ProductImage
            src={image}
            alt={product.name}
            className="size-full object-contain"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex max-w-[calc(100%-3.5rem)] flex-col items-start gap-2 sm:left-4 sm:top-4">
          {hasDiscount && (
            <span className="max-w-full truncate rounded-full bg-background/85 px-3 py-2 text-[10px] font-bold leading-none text-foreground shadow-sm backdrop-blur-sm sm:text-xs">
              Save: ৳{formatPrice(savedAmount)} (-{discountPercentage}%)
            </span>
          )}
        </div>
      </div>

      <div className="flex min-h-40 flex-1 flex-col border-t border-border/70 bg-card px-3 py-2.5 sm:min-h-42 sm:px-4 sm:py-3">
        {(product.category || product.brand) && (
          <div className="flex min-w-0 items-center justify-between gap-2">
            {product.category ? (
              <span className="line-clamp-1 min-w-0 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground sm:text-xs">
                {product.category}
              </span>
            ) : (
              <span />
            )}
            {product.brand && (
              <span className="max-w-[45%] shrink-0 truncate text-[10px] font-medium text-muted-foreground sm:text-xs">
                {product.brand}
              </span>
            )}
          </div>
        )}

        <div className="mt-1.5 flex min-w-0 items-start">
          <Link
            to={productUrl}
            title={product.name}
            className="line-clamp-2 min-h-9 min-w-0 flex-1 text-xs font-semibold leading-4 text-card-foreground transition-colors hover:text-primary sm:min-h-10 sm:text-sm sm:leading-5"
          >
            {product.name}
          </Link>
        </div>

        {(currentPrice != null || variant?.sku) && (
          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            {currentPrice != null && (
              <div className="min-w-0">
                <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[0.08em] text-muted-foreground sm:text-[10px]">
                  Price
                </span>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="text-base font-bold tracking-tight text-card-foreground sm:text-lg">
                    ৳{formatPrice(currentPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[10px] text-muted-foreground line-through sm:text-xs">
                      ৳{formatPrice(price)}
                    </span>
                  )}
                </div>
              </div>
            )}
            {variant?.sku && (
              <button
                type="button"
                onClick={handleCopySku}
                title={copied ? "Copied!" : "Copy product SKU"}
                aria-label={copied ? "Product SKU copied" : `Copy SKU ${variant.sku}`}
                className="flex h-7 shrink-0 items-center justify-center gap-1 rounded-md border border-border bg-card px-2 text-[10px] font-medium text-muted-foreground shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
              >
                {copied ? (
                  <Check className="size-3.5 text-green-600" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>{copied ? "Copied" : "Copy This Item"}</span>
              </button>
            )}
          </div>
        )}

        {/* <div className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
          <button
            type="button"
            title="Cart is not available yet"
            aria-label={`Add ${product.name} to cart`}
            className="group/cart-action flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1 rounded-full bg-button-primary px-1.5 text-[9px] font-semibold text-button-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:bg-button-primary/90 sm:h-9 sm:gap-1.5 sm:px-2 sm:text-[11px]"
          >
            <ShoppingCart
              className="size-3 shrink-0 transition-transform duration-200 group-hover/cart-action:-translate-y-0.5 sm:size-3.5"
              aria-hidden="true"
            />
            <span className="truncate">Add to Cart</span>
          </button>
          <button
            type="button"
            title="Ordering is not available yet"
            aria-label={`Order ${product.name} now`}
            className="group/order-action flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1 rounded-full bg-primary px-1.5 text-[9px] font-semibold text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90 sm:h-9 sm:gap-1.5 sm:px-2 sm:text-[11px]"
          >
            <span className="truncate">Order Now</span>
            <Truck
              className="size-3 shrink-0 transition-transform duration-300 group-hover/order-action:translate-x-1 sm:size-3.5"
              aria-hidden="true"
            />
          </button>
        </div> */}

      </div>
    </Card>
  );
};

export default ProductListCard;
