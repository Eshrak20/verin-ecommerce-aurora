import { Badge } from "@/components/ui/badge";
import BrandImage from "@/components/shared/BrandImage";
import { Button } from "@/components/ui/button";
import type { WishlistProduct } from "@/types";
import { Trash2 } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router";

interface WishlistItemProps {
    product: WishlistProduct;
    onRemove?: () => void;
    onBuyNow?: (product: WishlistProduct) => void;
    isRemoving?: boolean;
}

// URL স্ল্যাগ ফরম্যাট করার জন্য হেল্পার ফাংশন
const formatUrlSlug = (str?: string | null) => {
    if (!str) return "";
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
};

export const WishlistItem: React.FC<WishlistItemProps> = ({
    product,
    onRemove,
    onBuyNow,
    isRemoving = false,
}) => {
    const navigate = useNavigate();
    console.log(product);
    
    const currentPrice = product?.sale_price ?? product?.price;
    const originalPrice =
        product?.sale_price &&
            product.price &&
            product.sale_price < product.price
            ? product.price
            : null;

    const availableStock = product.available_stock ?? 0;

    // আপনার দেওয়া রিকোয়ারমেন্ট অনুযায়ী প্রোডাক্ট ডিটেইলস ইউআরএল তৈরি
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

    const handleCardClick = () => {
        navigate(`/${productUrl}`);
    };

    return (
        <article 
            onClick={handleCardClick}
            className="group relative flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40"
        >
            <div className="relative flex h-24 shrink-0 items-center justify-center overflow-hidden border-b border-border/50 bg-muted/30 p-2 sm:h-28">
                <BrandImage
                    src={product?.image}
                    alt={product.name}
                    loading="lazy"
                    className="size-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isRemoving}
                    onClick={(e) => {
                        e.stopPropagation(); // কার্ডের ক্লিক ইভেন্ট যেন ডিলিট বাটনে না পড়ে
                        onRemove?.();
                    }}
                    className="absolute right-1.5 top-1.5 size-7 rounded-full bg-card/90 text-muted-foreground shadow-sm transition-colors hover:bg-destructive/10 hover:text-destructive z-10"
                    aria-label={`Remove ${product.name} from wishlist`}
                >
                    <Trash2 className="size-3.5" />
                </Button>
            </div>

            <div className="flex flex-1 flex-col p-2.5 sm:p-3">
                {/* Stock Status Badges */}
                <div className="mb-1.5 flex min-h-5 items-center gap-2">
                    {availableStock <= 0 ? (
                        <Badge variant="destructive" className="rounded-full px-2 py-0.5 text-[10px]">
                            Out of Stock
                        </Badge>
                    ) : availableStock < 10 ? (
                        <Badge
                            variant="secondary"
                            className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] text-amber-700 hover:bg-amber-100 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-400"
                        >
                            Limited Stock
                        </Badge>
                    ) : (
                        <Badge
                            variant="secondary"
                            className="rounded-full px-2 py-0.5 text-[10px] text-green-700 dark:text-green-400"
                        >
                            In Stock
                        </Badge>
                    )}
                </div>

                <h3
                    title={product.name}
                    className="line-clamp-2 min-h-9 text-xs font-medium leading-4.5 text-foreground transition-colors group-hover:text-primary"
                >
                    {product.name}
                </h3>

                <div className="mt-auto flex min-h-9 items-end justify-between gap-1.5 pt-2">
                    <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-primary">
                            {currentPrice !== undefined && currentPrice !== null
                                ? `৳${Number(currentPrice).toLocaleString("en-BD")}`
                                : "Price unavailable"}
                        </div>
                        {originalPrice && (
                            <div className="text-xs text-muted-foreground line-through">
                                ৳{Number(originalPrice).toLocaleString("en-BD")}
                            </div>
                        )}
                    </div>
                    <Button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation(); // কার্ডের ক্লিক ইভেন্ট এড়ানোর জন্য
                            onBuyNow?.(product);
                        }}
                        disabled={availableStock <= 0}
                        className="h-7 shrink-0 rounded-full px-2.5 text-[11px] font-semibold z-10"
                    >
                        Buy Now
                    </Button>
                </div>
            </div>
        </article>
    );
};

export default WishlistItem;