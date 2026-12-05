import ProductImage from "@/components/common/ProductImage";
import { Card } from "@/components/ui/card";
import { formatPrice, formatUrlSlug } from "@/lib/utils";
import type { FeaturedProduct } from "@/types";
import {
  Check,
  Copy,
  Flame,
  Star
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

interface ProductCardProps {
  product: FeaturedProduct;
  compact?: boolean;
}

const ProductCard = ({ product, compact = false }: ProductCardProps) => {
  const productUrl = [
    "products",
    product.category_name,
    product.subcategory_name,
    product.brand_name,
    product.slug,
  ]
    .filter(Boolean)
    .map(formatUrlSlug)
    .join("/");

  const hasDiscount = product.discount_percentage > 0;
  const savedAmount = Math.max(0, product.price - product.sale_price);
  const [copied, setCopied] = useState(false);

  const handleCopySku = async () => {
    if (!product.sku) return;
    try {
      await navigator.clipboard.writeText(product.sku);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className={`group flex h-full min-w-0 flex-col gap-0 overflow-hidden border border-border bg-card p-0 shadow-sm backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/55 hover:shadow-lg ${compact ? "rounded-2xl" : "rounded-3xl"}`}>
      <div className={`relative shrink-0 overflow-hidden border-b border-border bg-card ${compact ? "aspect-[1.5]" : "aspect-[1.25] sm:aspect-[1.4] lg:aspect-[1.5]"}`}>
        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 flex items-center justify-center">
          <ProductImage
            src={product.image}
            alt={product.name}
            compact={compact}
            className="h-full w-full object-contain"
          />
        </Link>

        <div className={`pointer-events-none absolute z-10 flex max-w-[calc(100%-3.5rem)] flex-col items-start ${compact ? "left-2 top-2 gap-1" : "left-3 top-3 gap-2 sm:left-4 sm:top-4"}`}>
          {hasDiscount && (
            <span className={`max-w-full truncate rounded-full border border-border/70 bg-background/85 font-bold leading-none text-foreground shadow-sm backdrop-blur-xl ${compact ? "px-2 py-1.5 text-[8px]" : "px-3 py-2 text-[10px] sm:text-xs"}`}>
              Save: ৳{formatPrice(savedAmount)} (-{product.discount_percentage}
              %)
            </span>
          )}

          {product.is_flash_sale && product.flash_sale_name && (
            <span className={`flex max-w-full items-center truncate rounded-full border border-button-primary-foreground/20 bg-button-primary/90 font-semibold leading-none text-button-primary-foreground shadow-sm backdrop-blur-xl ${compact ? "gap-1 px-2 py-1 text-[8px]" : "gap-1.5 px-2.5 py-1.5 text-[9px] sm:text-[10px]"}`}>
              <Flame
                className={`shrink-0 text-primary-foreground ${compact ? "size-2.5" : "size-3"}`}
                aria-hidden="true"
              />
              <span className="truncate">{product.flash_sale_name}</span>
            </span>
          )}
        </div>
      </div>

      <div className={`flex flex-1 flex-col border-t border-border/70 bg-card ${compact ? "min-h-35 px-2.5 py-2" : "min-h-44 px-3 py-2.5 sm:min-h-46 sm:px-4 sm:py-3"}`}>
        <div className="flex min-w-0 items-center justify-between gap-2">
          {product.category_name ? (
            <span className={`line-clamp-1 min-w-0 font-bold uppercase tracking-[0.08em] text-muted-foreground ${compact ? "text-[8px]" : "text-[10px] sm:text-xs"}`}>
              {product.category_name}
            </span>
          ) : (
            <span />
          )}
          <div className={`flex shrink-0 items-center gap-1 text-muted-foreground ${compact ? "text-[8px]" : "text-[10px] sm:text-xs"}`}>
            <Star
              className={`fill-primary text-primary ${compact ? "size-2.5" : "size-3"}`}
              aria-hidden="true"
            />
            <span className="font-medium">
              {Number(product.avg_rating || 0).toFixed(1)}
            </span>
            <span>({product.total_review} reviews)</span>
          </div>
        </div>

        <div className={`flex min-w-0 items-start ${compact ? "mt-1" : "mt-1.5"}`}>
          <Link
            to={productUrl}
            title={product.name}
            className={`line-clamp-2 min-w-0 flex-1 font-semibold text-card-foreground transition-colors hover:text-primary ${compact ? "min-h-8 text-[10px] leading-4" : "min-h-9 text-xs leading-4 sm:min-h-10 sm:text-sm sm:leading-5"}`}>
            {product.name}
          </Link>
        </div>

        <div className={`mt-auto flex items-end justify-between gap-2 ${compact ? "pt-2" : "pt-3"}`}>
          <div className="min-w-0">
            <span className={`mb-0.5 block font-bold uppercase tracking-[0.08em] text-muted-foreground ${compact ? "text-[8px]" : "text-[9px] sm:text-[10px]"}`}>
              Price
            </span>
            <div className={`flex flex-wrap items-baseline ${compact ? "gap-x-1.5 gap-y-0.5" : "gap-x-2.5 gap-y-1"}`}>
              <span className={`font-bold tracking-tight text-card-foreground ${compact ? "text-sm" : "text-base sm:text-lg"}`}>
                ৳{formatPrice(product.sale_price)}
              </span>
              {hasDiscount && (
                <span className={`text-muted-foreground line-through ${compact ? "text-[8px]" : "text-[10px] sm:text-xs"}`}>
                  ৳{formatPrice(product.price)}
                </span>
              )}
            </div>
          </div>
          {product.sku && (
            <button
              type="button"
              onClick={handleCopySku}
              title={copied ? "Copied!" : "Copy product SKU"}
              aria-label={copied ? "Product SKU copied" : `Copy SKU ${product.sku}`}
              className={`flex shrink-0 items-center justify-center gap-1 rounded-md border border-border bg-card font-medium text-muted-foreground shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 ${compact ? "h-6 px-1.5 text-[8px]" : "h-7 px-2 text-[10px]"}`}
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

        {/* <div className={`grid grid-cols-2 ${compact ? "mt-2 gap-1" : "mt-3 gap-2 sm:mt-3.5 sm:gap-2.5"}`}>
          <button
            type="button"
            title="Cart is not available yet"
            className={`group/cart-action flex min-w-0 cursor-pointer items-center justify-center rounded-full border border-button-primary/20 bg-button-primary font-semibold text-button-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-button-primary/90 ${compact ? "h-7 gap-0.5 px-1 text-[8px]" : "h-8 gap-1 px-2 text-[9px] sm:h-9 sm:gap-1.5 sm:px-2.5 sm:text-[11px]"}`}>
            {!compact && (
              <ShoppingCart
                className="size-3 shrink-0 transition-transform duration-200 group-hover/cart-action:-translate-y-0.5 sm:size-3.5"
                aria-hidden="true"
              />
            )}
            <span className="truncate">Add to Cart</span>
          </button>
          <button
            type="button"
            title="Ordering is not available yet"
            className={`group/order-action flex min-w-0 cursor-pointer items-center justify-center rounded-full border border-primary/30 bg-primary font-semibold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-primary/90 ${compact ? "h-7 gap-0.5 px-1 text-[8px]" : "h-8 gap-1 px-2 text-[9px] sm:h-9 sm:gap-1.5 sm:px-2.5 sm:text-[11px]"}`}>
            <span className="truncate">Order Now</span>
            {!compact && (
              <Truck
                className="size-3 shrink-0 transition-transform duration-300 group-hover/order-action:translate-x-1.5 sm:size-3.5"
                aria-hidden="true"
              />
            )}
          </button>
        </div> */}

      </div>
    </Card>
  );
};

export default ProductCard;