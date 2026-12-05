import ProductCard from "@/components/common/ProductCard";
import type { FeaturedProduct } from "@/types";

interface FeaturedProductsProps {
  products: FeaturedProduct[];
}

const FeaturedProducts = ({ products }: FeaturedProductsProps) => {
  if (!products.length) return null;

  return (
    <section>
      <div className="featured-products-grid grid items-stretch gap-4 sm:gap-5 xl:gap-4">
        {products.map((product, index) => (
          <div
            key={product.id}
            data-reveal="adaptive"
            data-reveal-delay={String(index * 50)}
            className="min-w-0"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeaturedProducts;
