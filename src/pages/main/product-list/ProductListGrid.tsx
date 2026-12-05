import type { ProductListProduct } from "@/types";
import { PackageSearch } from "lucide-react";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import ProductListCard from "./ProductListCard";

interface ProductListGridProps {
  products: ProductListProduct[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const ProductListGrid = ({
  products,
  isLoading,
  isError,
  onRetry,
}: ProductListGridProps) => {
  if (isLoading) {
    return <BrandLoadingScreen />;
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
        <p className="text-sm text-destructive">
          Unable to load products. Please try again.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <PackageSearch
          className="size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <h3 className="mt-3 text-base font-semibold text-foreground">
          No products found
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          There are no products available in this listing yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
      {products.map((product, index) => (
        <div
          key={product.id}
          data-reveal="adaptive"
          data-reveal-delay={String(index * 50)}
          className="min-w-0"
        >
          <ProductListCard product={product} />
        </div>
      ))}
    </div>
  );
};

export default ProductListGrid;
