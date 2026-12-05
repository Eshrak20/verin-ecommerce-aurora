import { formatUrlSlug } from "@/lib/utils";
import type { NavbarBrand, NavbarCategory, NavbarSubCategory } from "@/types";
import { ChevronRight, Home } from "lucide-react";
import { Link } from "react-router";

interface ProductListHeaderProps {
  category: NavbarCategory;
  subcategory?: NavbarSubCategory;
  selectedBrand?: NavbarBrand;
  brands: { brand: NavbarBrand; subcategory: NavbarSubCategory }[];
}

const ProductListHeader = ({
  category,
  subcategory,
  selectedBrand,
  brands,
}: ProductListHeaderProps) => {
  const categoryPath = `/${formatUrlSlug(category.name)}`;
  const subcategoryPath = subcategory
    ? `${categoryPath}/${formatUrlSlug(subcategory.name)}`
    : undefined;

  return (
    <header data-reveal="left" className="border-b border-border/70 pb-5">
      <nav
        aria-label="Breadcrumb"
        className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link
          to="/"
          aria-label="Home"
          className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Home className="size-3.5" />
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <Link
          to={categoryPath}
          className="transition-colors hover:text-primary">
          {category.name}
        </Link>
        {subcategory && (
          <>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <Link
              to={subcategoryPath ?? categoryPath}
              className="transition-colors hover:text-primary">
              {subcategory.name}
            </Link>
          </>
        )}
        {selectedBrand && (
          <>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-foreground">
              {selectedBrand.name}
            </span>
          </>
        )}
      </nav>

      <h1 data-reveal="left" data-reveal-delay="60" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {selectedBrand
          ? `${selectedBrand.name} ${subcategory?.name ?? category.name}`
          : (subcategory?.name ?? category.name)}
      </h1>
      <p data-reveal="left" data-reveal-delay="120" className="mt-1.5 max-w-3xl text-sm leading-6 text-muted-foreground">
        Browse products
        {selectedBrand ? ` from ${selectedBrand.name}` : ""}
        {subcategory ? ` in ${subcategory.name}` : ` in ${category.name}`}.
      </p>

      {brands.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Shop by brand
          </p>
          <ul className="flex flex-wrap gap-2">
            {brands.map(({ brand, subcategory: brandSubcategory }) => (
              <li key={brand.id}>
                <Link
                  to={`${categoryPath}/${formatUrlSlug(brandSubcategory.name)}/${formatUrlSlug(brand.name)}`}
                  className="inline-flex min-h-8 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {brand.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};

export default ProductListHeader;
