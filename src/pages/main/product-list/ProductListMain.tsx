import CommonPagination from "@/components/common/CommonPagination";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { formatUrlSlug } from "@/lib/utils";
import { useGetNavbarCategoriesQuery, useGetProductListsQuery } from "@/redux/api";
import type {
  NavbarBrand,
  NavbarSubCategory,
  ProductListRequest,
} from "@/types";
import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router";
import ProductListFilters from "./ProductListFilters";
import ProductListGrid from "./ProductListGrid";
import ProductListHeader from "./ProductListHeader";

const ProductListMain = () => {
  const { categorySlug, subcategorySlug, brandSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const minPrice = searchParams.get("min_price") ?? undefined;
  const maxPrice = searchParams.get("max_price") ?? undefined;

  // Extract dynamic attribute filters from searchParams (e.g. attr_11=1)
  const selectedAttributes = useMemo(() => {
    const attrs: Record<string, string[]> = {};
    searchParams.forEach((value, key) => {
      if (key.startsWith("attr_")) {
        const attrId = key.replace("attr_", "");
        attrs[attrId] = value.split(",");
      }
    });
    return attrs;
  }, [searchParams]);

  const {
    data: navbarData,
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useGetNavbarCategoriesQuery();
  const categories = navbarData?.data ?? [];

  const category = categories.find(
    (item) => formatUrlSlug(item.name) === categorySlug,
  );
  const subcategory = category?.sub_categories.find(
    (item) => formatUrlSlug(item.name) === subcategorySlug,
  );
  const brand = subcategory?.brands
    .find((item) => formatUrlSlug(item.name) === brandSlug);

  // Keep the slider's full price scale independent of the currently filtered results.
  const priceRangeRequest = useMemo<ProductListRequest | undefined>(() => {
    if (!category) return undefined;

    return {
      category_id: category.id,
      per_page: 10,
      page: 1,
      ...(brandSlug && brand ? { brand_id: brand.id } : {}),
      ...(!brandSlug && subcategorySlug && subcategory ? { subcategory_id: subcategory.id } : {}),
    };
  }, [category, subcategory, brand, brandSlug, subcategorySlug]);

  // Product results apply every active filter, including the selected price limits.
  const request = useMemo<ProductListRequest | undefined>(() => {
    if (!priceRangeRequest) return undefined;

    return {
      ...priceRangeRequest,
      page,
      ...(Object.keys(selectedAttributes).length > 0 ? { attributes: selectedAttributes } : {}),
      ...(minPrice ? { min_price: Number(minPrice) } : {}),
      ...(maxPrice ? { max_price: Number(maxPrice) } : {}),
    };
  }, [priceRangeRequest, page, selectedAttributes, minPrice, maxPrice]);

  const {
    data: productData,
    isLoading: isLoadingProducts,
    isError: isProductsError,
    refetch: refetchProducts,
  } = useGetProductListsQuery(request ?? skipToken);
  const {
    currentData: priceRangeData,
    isLoading: isLoadingFilters,
  } = useGetProductListsQuery(
    priceRangeRequest ?? skipToken
  );

  const availableBrands = useMemo(() => {
    const brandGroups: NavbarSubCategory[] = subcategory
      ? [subcategory]
      : category?.sub_categories ?? [];
    const uniqueBrands = new Map<
      number,
      { brand: NavbarBrand; subcategory: NavbarSubCategory }
    >();

    brandGroups.forEach((group) => {
      group.brands.forEach((item) => {
        if (!uniqueBrands.has(item.id)) {
          uniqueBrands.set(item.id, { brand: item, subcategory: group });
        }
      });
    });

    return [...uniqueBrands.values()];
  }, [category, subcategory]);

  // Handlers for updating filters in URL
  const handleAttributeChange = (attributeId: string, value: string, checked: boolean) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set("page", "1"); // Reset to page 1 on filter change
      
      const currentValues = nextParams.get(`attr_${attributeId}`)?.split(",") || [];
      let updatedValues: string[];

      if (checked) {
        updatedValues = [...currentValues, value];
      } else {
        updatedValues = currentValues.filter((v) => v !== value);
      }

      if (updatedValues.length > 0) {
        nextParams.set(`attr_${attributeId}`, updatedValues.join(","));
      } else {
        nextParams.delete(`attr_${attributeId}`);
      }

      return nextParams;
    });
  };

  const handlePriceChange = (min: string, max: string) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set("page", "1");
      if (min) nextParams.set("min_price", min);
      else nextParams.delete("min_price");

      if (max) nextParams.set("max_price", max);
      else nextParams.delete("max_price");

      return nextParams;
    });
  };

  const handleClearFilters = () => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      const filterKeys = [...nextParams.keys()].filter(
        (key) => key === "min_price" || key === "max_price" || key.startsWith("attr_"),
      );
      filterKeys.forEach((key) => nextParams.delete(key));
      nextParams.set("page", "1");
      return nextParams;
    });
  };

  const handlePageChange = (nextPage: number) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set("page", String(nextPage));
      return nextParams;
    });
  };

  if (isLoadingCategories) {
    return <BrandLoadingScreen />;
  }

  if (isCategoriesError) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-destructive">Unable to load categories.</p>
        <button
          type="button"
          onClick={() => void refetchCategories()}
          className="mt-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!category || (subcategorySlug && !subcategory) || (brandSlug && !brand)) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-xl font-semibold text-foreground">
          Category or brand not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing may have moved or is no longer available.
        </p>
      </div>
    );
  }

  const products = productData?.data.products ?? [];
  // Filter options come from the stable, unfiltered query so they remain visible
  // while filtered product requests are loading or return different options.
  const filtersData = priceRangeData?.data.filters ?? productData?.data.filters ?? [];
  const priceRange = priceRangeData?.data.price ?? productData?.data.price;
  const pagination = productData?.data.meta;
  const title = brand?.name ?? subcategory?.name ?? category.name;

  return (
    <main className="mx-auto w-full max-w-7xl rounded-2xl border border-white/50 bg-card/70 px-3 py-6 shadow-sm backdrop-blur-xl sm:px-5 sm:py-8">
      <ProductListHeader
        category={category}
        subcategory={subcategory}
        selectedBrand={brand}
        brands={brand ? [] : availableBrands}
      />

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)]">
        <div data-reveal="left">
        <ProductListFilters
          filters={filtersData}
          priceRange={priceRange}
          isLoading={isLoadingFilters}
          selectedAttributes={selectedAttributes}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onAttributeChange={handleAttributeChange}
          onPriceChange={handlePriceChange}
          onClearFilters={handleClearFilters}
        />
        </div>

        <section className="min-w-0" aria-label={`${title} products`}>
          <div data-reveal="up" className="mb-4 flex min-h-12 flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground sm:text-base">
              {title}
            </h2>
            {pagination && (
              <p className="text-xs text-muted-foreground">
                {pagination.total}{" "}
                {pagination.total === 1 ? "product" : "products"}
              </p>
            )}
          </div>

          <ProductListGrid
            products={products}
            isLoading={isLoadingProducts}
            isError={isProductsError}
            onRetry={() => void refetchProducts()}
          />

          {pagination && pagination.last_page > 1 && (
            <CommonPagination
              pagination={{
                current_page: pagination.current_page,
                last_page: pagination.last_page,
              }}
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </div>
    </main>
  );
};

export default ProductListMain;