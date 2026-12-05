import BrandImage from "@/components/shared/BrandImage";
import { formatUrlSlug } from "@/lib/utils";
import { useGetProductSearchQuery } from "@/redux/api";
import type { ProductSearchItem } from "@/types";
import { Loader2, Search, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router";

interface NavSearchbarProps {
  searchTerm: string;
  handleSearch: (e: FormEvent<HTMLFormElement>) => void;
  handleInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  clearSearch: () => void;
  mobileOnly?: boolean;
}

const NavSearchbar = ({
  searchTerm,
  handleSearch,
  handleInputChange,
  clearSearch,
  mobileOnly = false,
}: NavSearchbarProps) => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: searchResponse, isLoading } = useGetProductSearchQuery(
    {
      q: debouncedSearchTerm.trim(),
      per_page: 100,
      page: 1,
    },
    {
      skip: !debouncedSearchTerm.trim(),
    }
  );

  const products = searchResponse?.data?.products || [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProductClick = (product: ProductSearchItem) => {
    setIsDropdownOpen(false);
    clearSearch();

    const pathSegments = [
      "products",
      product.category,
      product.subcategory,
      product.brand,
      product.slug,
    ];

    const productUrl = pathSegments
      .filter(Boolean)
      .map((seg) => formatUrlSlug(String(seg)))
      .join("/");

    navigate(`/${productUrl}`);
  };

  const onFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSearch(e);
    const trimmed = searchTerm.trim();
    setIsDropdownOpen(false);
    if (trimmed) {
      navigate(`/search-results?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search-results");
    }
  };

  const renderDropdownContent = () => {
    if (!isDropdownOpen || !searchTerm.trim()) return null;

    return (
      <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-border bg-card p-2 shadow-2xl backdrop-blur-xl">
        {isLoading ? (
          <div className="flex items-center justify-center py-6 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="ml-2 text-xs font-medium">Searching...</span>
          </div>
        ) : products.length > 0 ? (
          <div className="divide-y divide-border/40">
            {products.map((product) => {
              const currentPrice = product.sale_price ?? product.price;
              return (
                <div
                  key={product.id}
                  onClick={() => handleProductClick(product)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl p-2.5 transition-colors hover:bg-muted/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/30 p-1">
                      <BrandImage
                        src={product.image}
                        alt={product.name}
                        className="size-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="line-clamp-1 text-xs font-semibold text-foreground">
                        {product.name}
                      </h4>
                      <p className="mt-0.5 text-[11px] font-mono text-muted-foreground">
                        {product.sku}
                      </p>
                    </div>
                  </div>
                  {currentPrice !== undefined && currentPrice !== null && (
                    <div className="shrink-0 text-right text-xs font-bold text-foreground">
                      ৳{Number(currentPrice).toLocaleString("en-BD")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No products found
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Search */}
      {!mobileOnly && (
        <div ref={searchRef} className="relative hidden flex-1 items-center md:flex md:max-w-2xl">
          <form
            onSubmit={onFormSubmit}
            className="relative flex w-full items-center"
            onChange={() => {
              if (searchTerm.trim()) setIsDropdownOpen(true);
            }}
          >
            {searchTerm && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-16.5 top-1/2 h-5 w-px -translate-y-1/2 rounded-full bg-border"
              />
            )}

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                handleInputChange(e);
                if (e.target.value.trim()) {
                  setIsDropdownOpen(true);
                } else {
                  setIsDropdownOpen(false);
                }
              }}
              placeholder="Search any products..."
              className={`w-full rounded-full border border-border bg-card py-2.5 pl-5 text-[15px] font-normal leading-5 text-foreground transition-all placeholder:font-normal placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none focus:ring-4 focus:ring-primary/10 ${searchTerm ? "pr-28" : "pr-14"
                }`}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  setIsDropdownOpen(false);
                }}
                className="group absolute right-19 flex h-[24.5px] w-[24.5px] items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                aria-label="Clear search"
              >
                <X
                  className="transition-transform duration-300 group-hover:rotate-90"
                  size={14}
                />
              </button>
            )}

            <button
              type="submit"
              className="group absolute bottom-1.5 right-1.5 top-1.5 flex cursor-pointer items-center justify-center rounded-full bg-button-primary px-4 text-button-primary-foreground shadow-sm transition-colors hover:bg-primary hover:shadow-md"
              aria-label="Search"
            >
              <Search
                className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110"
                size={16}
                strokeWidth={2.2}
              />
            </button>
          </form>

          {renderDropdownContent()}
        </div>
      )}

      {/* Mobile Search */}
      {mobileOnly && (
        <div ref={searchRef} className="relative mt-0.5 bg-secondary pb-3 md:hidden">
          <form onSubmit={onFormSubmit} className="relative flex w-full items-center">
            {searchTerm && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-14.5 top-1/2 h-5 w-px -translate-y-1/2 rounded-full bg-border"
              />
            )}

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                handleInputChange(e);
                if (e.target.value.trim()) {
                  setIsDropdownOpen(true);
                } else {
                  setIsDropdownOpen(false);
                }
              }}
              placeholder="Search products..."
              className={`w-full rounded-full border border-border bg-card py-2.5 pl-4 text-[15px] font-normal leading-5 text-foreground placeholder:font-normal focus:border-primary focus:bg-card focus:outline-none ${searchTerm ? "pr-26" : "pr-12"
                }`}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  setIsDropdownOpen(false);
                }}
                className="group absolute right-17 flex h-[24.5px] w-[24.4px] items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                aria-label="Clear search"
              >
                <X
                  className="transition-transform duration-300 group-hover:rotate-90"
                  size={14}
                />
              </button>
            )}

            <button
              type="submit"
              className="group absolute bottom-1 right-1 top-1 flex cursor-pointer items-center justify-center rounded-full bg-button-primary px-4 text-button-primary-foreground shadow-sm transition-colors hover:bg-primary hover:shadow-md"
              aria-label="Submit search"
            >
              <Search
                className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110"
                size={16}
                strokeWidth={2.2}
              />
            </button>
          </form>

          {renderDropdownContent()}
        </div>
      )}
    </>
  );
};

export default NavSearchbar;