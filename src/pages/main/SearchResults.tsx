import BrandImage from "@/components/shared/BrandImage";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { formatPrice, formatUrlSlug } from "@/lib/utils";
import { useGetProductSearchQuery } from "@/redux/api";
import type { ProductSearchItem } from "@/types";
import { SearchX } from "lucide-react";
import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

type SearchResultProduct = ProductSearchItem & {
    category_name?: string | null;
    subcategory_name?: string | null;
    brand_name?: string | null;
    price?: number | string | null;
    sale_price?: number | string | null;
};

const buildProductUrl = (product: SearchResultProduct) => {
    const pathSegments = [
        "products",
        product.category_name ?? product.category,
        product.subcategory_name ?? product.subcategory,
        product.brand_name ?? product.brand,
        product.slug,
    ];

    return `/${pathSegments
        .filter(Boolean)
        .map((seg) => formatUrlSlug(String(seg)))
        .join("/")}`;
};

export const SearchResults: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const query = (searchParams.get("q") || "").trim();

    const { data, isLoading, isError } = useGetProductSearchQuery(
        {
            q: query,
            per_page: 100,
            page: 1,
        },
        {
            skip: !query,
        }
    );

    const products = (data?.data?.products ?? []) as SearchResultProduct[];
    const totalCount = data?.data?.meta?.total ?? products.length;

    const handleViewDetails = (e: React.MouseEvent, product: SearchResultProduct) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(buildProductUrl(product));
    };

    if (isLoading) {
        return <BrandLoadingScreen />;
    }

    return (
        <main className="min-h-[75vh] bg-background px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-360">
                {/* Header Section */}
                <header className="mb-8 text-center">
                    <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                        Search results for{" "}
                        <span className="font-extrabold text-foreground">“{query}”</span>
                    </h1>
                    <div className="mx-auto mt-2 h-0.5 w-8 rounded-full bg-primary" />
                    <p className="mt-2.5 text-xs font-medium text-muted-foreground sm:text-sm">
                        {query ? `${totalCount} products found` : "Enter a keyword to search"}
                    </p>
                </header>

                {isError ? (
                    <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-10 text-center text-sm text-destructive">
                        Unable to load search results. Please try again.
                    </div>
                ) : !query || products.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
                        <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-muted">
                            <SearchX className="size-7 text-muted-foreground" />
                        </div>
                        <h2 className="text-base font-semibold text-foreground">
                            No products found
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            {query
                                ? `We couldn't find any products matching “${query}”.`
                                : "Try searching for watches, belts, accessories, and more."}
                        </p>
                    </div>
                ) : (
                    <section
                        aria-label="Search results"
                        className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4"
                    >
                        {products.map((product) => {
                            const productUrl = buildProductUrl(product);
                            const rawPrice = product.sale_price ?? product.price;
                            const parsedPrice =
                                rawPrice !== undefined && rawPrice !== null
                                    ? Number(rawPrice)
                                    : NaN;
                            const hasValidPrice = Number.isFinite(parsedPrice);

                            return (
                                <article
                                    key={product.id}
                                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md"
                                >
                                    <Link to={productUrl} className="flex flex-1 flex-col">
                                        {/* Product Image */}
                                        <div className="flex aspect-square w-full items-center justify-center bg-white p-4">
                                            <BrandImage
                                                src={product.image}
                                                alt={product.name}
                                                className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
                                            />
                                        </div>

                                        {/* Product Title & Optional Price */}
                                        <div className="flex flex-1 flex-col justify-between bg-muted/35 p-3.5">
                                            <h2 className="line-clamp-2 text-xs font-medium leading-snug text-foreground transition-colors group-hover:text-primary sm:text-[13px]">
                                                {product.name}
                                            </h2>

                                            {hasValidPrice && (
                                                <div className="mt-2.5 flex items-baseline gap-2">
                                                    <span className="text-sm font-bold text-foreground">
                                                        ৳{formatPrice(parsedPrice)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </Link>

                                    {/* View Details Button */}
                                    <div className="bg-muted/35 px-3.5 pb-3.5 pt-1">
                                        <button
                                            type="button"
                                            onClick={(e) => handleViewDetails(e, product)}
                                            className="h-9 w-full cursor-pointer rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-2xs transition-colors hover:bg-primary/90"
                                        >
                                            View details
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}
            </div>
        </main>
    );
};

export default SearchResults;