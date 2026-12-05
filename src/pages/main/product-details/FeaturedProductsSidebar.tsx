import BrandImage from "@/components/shared/BrandImage";
import { formatPrice, formatUrlSlug } from "@/lib/utils";
import type { FeaturedProduct } from "@/types";
import { ArrowUpRight, Star } from "lucide-react";
import { Link } from "react-router";

interface FeaturedProductsSidebarProps {
    products?: FeaturedProduct[];
    title?: string;
}

const FeaturedProductsSidebar = ({
    products = [],
    title = "Featured Products",
}: FeaturedProductsSidebarProps) => {
    if (products.length === 0) return null;

    return (
        <section
            aria-labelledby="featured-products-sidebar-title"
            className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm"
        >
            <header className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-4 sm:px-5">
                <div>
                    <h3
                        id="featured-products-sidebar-title"
                        className="text-base font-bold tracking-tight text-foreground sm:text-lg"
                    >
                        {title}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        Handpicked for you
                    </p>
                </div>
                <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    {products.length} picks
                </span>
            </header>

            <div className="space-y-2.5 p-2.5 sm:space-y-3 sm:p-3">
                {products.map((item, index) => {
                    const currentPrice = item.sale_price ?? item.regular_sale_price ?? item.price;
                    const originalPrice =
                        item.price && Number(item.price) > Number(currentPrice)
                            ? item.price
                            : null;
                    const hasReviews = item.total_review > 0;

                    const productUrl = [
                        "products",
                        item.category_name,
                        item.subcategory_name,
                        item.brand_name,
                        item.slug,
                    ]
                        .filter(Boolean)
                        .map(formatUrlSlug)
                        .join("/");

                    return (
                        <Link
                            key={item.id}
                            data-reveal={index % 2 === 0 ? "up" : "down"}
                            data-reveal-delay={String(index * 50)}
                            to={`/${productUrl}`}
                            aria-label={`View ${item.name}, ৳${formatPrice(currentPrice)}`}
                            className="group flex min-w-0 items-center gap-3 rounded-xl border border-border/50 bg-background/35 p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-background/80 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:gap-3.5 sm:p-3"
                        >
                            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border/50 bg-white p-1 sm:size-18">
                                <BrandImage
                                    src={item.image}
                                    alt={item.name}
                                    loading="lazy"
                                    className="size-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                    <h4
                                        title={item.name}
                                        className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary"
                                    >
                                        {item.name}
                                    </h4>
                                    <ArrowUpRight
                                        aria-hidden="true"
                                        className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary group-hover:opacity-100"
                                    />
                                </div>

                                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className="text-sm font-bold tracking-tight text-primary sm:text-base">
                                        ৳{formatPrice(currentPrice)}
                                    </span>
                                    {originalPrice && (
                                        <span className="text-xs text-muted-foreground line-through">
                                            ৳{formatPrice(originalPrice)}
                                        </span>
                                    )}
                                    {item.discount_percentage > 0 && (
                                        <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                            {item.discount_percentage}% off
                                        </span>
                                    )}
                                </div>

                                {hasReviews && (
                                    <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                        <Star
                                            aria-hidden="true"
                                            className="size-3 fill-primary text-primary"
                                        />
                                        <span>{Number(item.avg_rating).toFixed(1)}</span>
                                        <span>({item.total_review})</span>
                                    </div>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
};

export default FeaturedProductsSidebar;