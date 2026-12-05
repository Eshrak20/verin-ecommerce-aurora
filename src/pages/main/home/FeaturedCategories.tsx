import type { IHomeCategory } from "@/types";
import { ArrowUpRight } from "lucide-react";

interface FeaturedCategoriesProps {
  categories: IHomeCategory[];
}

const FeaturedCategories = ({ categories }: FeaturedCategoriesProps) => {
  if (!categories.length) return null;
  const visibleCategories = categories.slice(0, 12);

  return (
    <section
      className="mt-12 sm:mt-16"
      aria-labelledby="featured-category-title">
      <div className="mb-6 flex items-end justify-between gap-6 sm:mb-8">
        <div>
          <p data-reveal data-reveal-delay="0" className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Explore the collection
          </p>
          <h2
            data-reveal="left"
            data-reveal-delay="60"
            id="featured-category-title"
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Featured Category
          </h2>
          <p data-reveal data-reveal-delay="120" className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
            Get Your Desired Product from Featured Category!
          </p>
        </div>
        <span
          className="hidden h-px flex-1 bg-border sm:block"
          aria-hidden="true"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
        {visibleCategories.map((category, index) => {
          return (
            <div
              key={category.id}
              data-reveal="adaptive"
              data-reveal-delay={String(index * 50)}
              className="min-w-0"
            >
            <a
              href={`/${category.slug}`}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-white shadow-[0_4px_14px_-10px_rgba(43,36,32,0.28)] transition duration-300 hover:-translate-y-1 hover:border-2 hover:border-primary/50 hover:shadow-[0_14px_28px_-18px_rgba(43,36,32,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <div className="relative aspect-[1.18] overflow-hidden bg-white px-[1.5px]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="size-full object-contain transition duration-500 ease-out group-hover:scale-105"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                <span className="absolute left-3 top-3 size-1.5 rounded-full bg-primary opacity-0 transition duration-300 group-hover:opacity-100" />
              </div>
              <div className="flex min-h-14 items-center justify-between gap-2 border-t border-border/60 bg-white px-3 py-2 sm:min-h-16 sm:px-4 sm:py-2.5">
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-card-foreground transition-colors group-hover:text-primary sm:text-base">
                  {category.name}
                </h3>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-white text-muted-foreground shadow-sm transition duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2.2}
                  />
                </span>
              </div>
            </a>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturedCategories;
