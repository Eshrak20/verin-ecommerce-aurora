import { formatUrlSlug } from "@/lib/utils";
import type { NavbarCategory } from "@/types";
import { ChevronRight } from "lucide-react";
import React from "react";
import { Link } from "react-router";

interface MobileCategoryItemProps {
  category: NavbarCategory;
  openMobileCategoryId: number | null;
  openMobileSubCategoryId: number | null;
  onToggleCategory: (id: number) => void;
  onToggleSubCategory: (id: number) => void;
  onCloseMobileMenu: () => void;
}

export const MobileCategoryItem: React.FC<MobileCategoryItemProps> = ({
  category,
  openMobileCategoryId,
  openMobileSubCategoryId,
  onToggleCategory,
  onToggleSubCategory,
  onCloseMobileMenu,
}) => {
  const isCategoryOpen = openMobileCategoryId === category.id;
  const categoryHref = `/${formatUrlSlug(category.name)}`;

  if (!category.sub_categories.length) {
    return (
      <Link
        to={categoryHref}
        onClick={onCloseMobileMenu}
        className="flex items-center rounded-3xl border border-white/45 bg-white/35 px-5 py-3 text-sm font-medium text-secondary-foreground shadow-sm transition-colors hover:bg-primary/10 hover:text-primary sm:py-3.5 sm:text-base"
      >
        {category.name}
      </Link>
    );
  }

  return (
    <section className={`rounded-3xl border border-white/45 bg-white/35 px-5 shadow-sm transition-colors ${isCategoryOpen ? "border-primary/25" : ""}`}>
      <div className="-mx-5 flex items-center justify-between gap-2 rounded-3xl px-5 py-2.5 text-sm font-medium text-secondary-foreground sm:text-base">
        <Link
          to={categoryHref}
          onClick={onCloseMobileMenu}
          className="min-w-0 flex-1 py-1.5 transition-colors hover:text-primary"
        >
          {category.name}
        </Link>
        <button
          type="button"
          aria-label={`${isCategoryOpen ? "Collapse" : "Browse"} ${category.name} subcategories`}
          aria-expanded={isCategoryOpen}
          onClick={() => onToggleCategory(category.id)}
          className="grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-primary/10 hover:text-primary"
        >
          <ChevronRight size={18} className={`text-muted-foreground transition-transform ${isCategoryOpen ? "rotate-90 text-primary" : ""}`} />
        </button>
      </div>

      {isCategoryOpen && (
        <ul className="space-y-1 border-t border-border/70 pb-3 pt-2">
          {category.sub_categories.map((subCategory) => {
            const isSubOpen = openMobileSubCategoryId === subCategory.id;
            return (
              <li key={subCategory.id}>
                {subCategory.brands?.length > 0 ? (
                  <div>
                    <div className="flex items-center gap-1 rounded-lg pr-1 transition-colors hover:bg-primary/10">
                      <Link
                        to={`/${formatUrlSlug(category.name)}/${formatUrlSlug(subCategory.name)}`}
                        onClick={onCloseMobileMenu}
                        className="min-w-0 flex-1 px-3 py-2 text-sm text-secondary-foreground hover:text-primary"
                      >
                        {subCategory.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={`${isSubOpen ? "Collapse" : "Browse"} ${subCategory.name} brands`}
                        aria-expanded={isSubOpen}
                        onClick={() => onToggleSubCategory(subCategory.id)}
                        className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      >
                        <ChevronRight size={15} className={`transition-transform ${isSubOpen ? "rotate-90 text-primary" : ""}`} />
                      </button>
                    </div>

                    {isSubOpen && (
                      <div className="mb-2 ml-3 border-l border-primary/25 pl-3">
                        <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-primary">Brand</p>
                        <ul className="space-y-0.5">
                          {subCategory.brands.map((brand) => (
                            <li key={brand.id}>
                              <Link
                                onClick={onCloseMobileMenu}
                                to={`/${formatUrlSlug(category.name)}/${formatUrlSlug(subCategory.name)}/${formatUrlSlug(brand.name)}`}
                                className="block cursor-pointer rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                              >
                                {brand.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    onClick={onCloseMobileMenu}
                    to={`/${formatUrlSlug(category.name)}/${formatUrlSlug(subCategory.name)}`}
                    className="block cursor-pointer rounded-lg px-3 py-2 text-sm text-secondary-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    {subCategory.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};