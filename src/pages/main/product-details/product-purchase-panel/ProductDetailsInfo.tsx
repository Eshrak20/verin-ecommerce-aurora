import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import type { ProductDetails, ProductDetailVariant } from "@/types";
import { Check, Copy } from "lucide-react";
import React from "react";
import { toast } from "sonner";

interface ProductDetailsInfoProps {
    product: ProductDetails;
    variant?: ProductDetailVariant;
    availableStock: number;
    copied: boolean;
    setCopied: React.Dispatch<React.SetStateAction<boolean>>;
}

const ProductDetailsInfo = ({
    product,
    variant,
    availableStock,
    copied,
    setCopied,
}: ProductDetailsInfoProps) => {
    const hasDiscount = (variant?.discount_percentage ?? 0) > 0;

    const handleCopySku = async () => {
        if (!variant?.sku) return;

        try {
            await navigator.clipboard.writeText(variant.sku);
            setCopied(true);
            toast.success("Product SKU copied!");

            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            toast.error("Unable to copy SKU. Please copy it manually.");
        }
    };

    return (
        <>
            {/* Product heading and category */}
            <div>

                <h1 className="text-xl font-semibold leading-snug text-primary sm:text-2xl">
                    {product.name}
                </h1>

                {variant && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-white/40 bg-background/15 px-3 py-2.5 shadow-sm backdrop-blur-xl">
                        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Price
                        </span>
                        <span className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
                            ৳{formatPrice(variant.sale_price)}
                        </span>
                        {hasDiscount && (
                            <>
                                <span className="text-sm text-muted-foreground line-through">
                                    ৳{formatPrice(variant.price)}
                                </span>
                                <span className="rounded-full bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
                                    {variant.discount_percentage}% off
                                </span>
                            </>
                        )}
                    </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="rounded-full px-3 py-1">
                        Brand: {product.brand_name}
                    </Badge>

                    <Badge variant="secondary" className="rounded-full px-3 py-1">
                        Category: {product.category_name}
                    </Badge>

                    <Badge variant="secondary" className="rounded-full px-3 py-1">
                        Subcategory: {product.subcategory_name}
                    </Badge>
                </div>
            </div>

            {/* Selected variant pricing and stock status badges */}
            {variant && (
                <section className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        {hasDiscount && (
                            <>
                                <Badge variant="secondary" className="rounded-full px-3 py-1">
                                    Regular Price: ৳{formatPrice(variant.price)}
                                </Badge>

                                <Badge
                                    variant="secondary"
                                    className="rounded-full px-3 py-1 text-green-700"
                                >
                                    {variant.discount_percentage}% OFF
                                </Badge>
                            </>
                        )}

                        {/* Dynamic Stock Status Badge */}
                        {availableStock <= 0 ? (
                            <Badge variant="destructive" className="rounded-full px-3 py-1">
                                Out of Stock
                            </Badge>
                        ) : availableStock < 10 ? (
                            <Badge
                                variant="secondary"
                                className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-amber-700 hover:bg-amber-100 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-400"
                            >
                                Limited Stock
                            </Badge>
                        ) : (
                            <Badge
                                variant="secondary"
                                className="rounded-full px-3 py-1 text-green-700 dark:text-green-400"
                            >
                                In Stock
                            </Badge>
                        )}
                    </div>

                    {/* Copyable SKU */}
                    <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Copy SKU ${variant.sku}`}
                        title={copied ? "Copied!" : "Click to copy SKU"}
                        onClick={handleCopySku}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                void handleCopySku();
                            }
                        }}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-border/60 bg-muted/30 px-3 py-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">Product SKU</p>
                            <p className="break-all text-sm font-semibold">{variant.sku}</p>
                        </div>

                        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                            {copied ? (
                                <>
                                    <Check className="size-4 text-green-600" />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="size-4" />
                                    Copy
                                </>
                            )}
                        </span>
                    </div>
                </section>
            )}

            {/* Product overview */}
            {product.short_description && (
                <section>
                    <h2 className="mb-2 text-sm font-semibold">Product Overview</h2>
                    <div
                        className="product-description text-sm leading-6 text-muted-foreground"
                        dangerouslySetInnerHTML={{
                            __html: product.short_description,
                        }}
                    />
                </section>
            )}
        </>
    );
};

export default ProductDetailsInfo;