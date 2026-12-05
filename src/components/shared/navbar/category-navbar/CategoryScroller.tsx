import type { NavbarCategory } from "@/types";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import React, { type RefObject } from "react";
import { formatUrlSlug } from "@/lib/utils";
import { Link } from "react-router";

interface CategoryScrollerProps {
  categories: NavbarCategory[];
  activeHoverCategory: number | null;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  categoryScrollerRef: RefObject<HTMLDivElement | null>;
  onCategoryMouseEnter: (
    event: React.MouseEvent<HTMLLIElement>,
    category: NavbarCategory,
  ) => void;
  onScrollCategories: (direction: -1 | 1) => void;
  onResetHover: () => void;
  onScroll: () => void;
}

export const CategoryScroller: React.FC<CategoryScrollerProps> = ({
  categories,
  activeHoverCategory,
  canScrollLeft,
  canScrollRight,
  categoryScrollerRef,
  onCategoryMouseEnter,
  onScrollCategories,
  onResetHover,
  onScroll,
}) => {
  return (
    <div className="relative mx-auto w-full max-w-[85%]">
      <div
        ref={categoryScrollerRef}
        onScroll={onScroll}
        className="mx-[33.5px] overflow-x-auto overscroll-x-contain scroll-smooth [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}>
        <ul className="flex w-max min-w-full flex-nowrap items-center justify-start gap-x-3.25 text-[13px] font-semibold tracking-wide text-secondary-foreground">
          {categories.map((category) => {
            const isHovered = activeHoverCategory === category.id;
            return (
              <li
                key={category.id}
                onMouseEnter={(e) => onCategoryMouseEnter(e, category)}
                className="group relative shrink-0 cursor-pointer whitespace-nowrap py-3.5">
                <Link
                  to={`/${formatUrlSlug(category.name)}`}
                  className={`inline-flex items-center gap-1.5 transition-colors duration-200 ${isHovered ? "text-primary" : "group-hover:text-primary"}`}>
                  <span>{category.name}</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform duration-200 ${isHovered ? "rotate-180" : ""}`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Gradients and Scroll Buttons */}
      {canScrollLeft && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[33.5px] z-20 w-12 bg-linear-to-r from-secondary via-secondary/85 to-transparent"
        />
      )}
      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-[33.5px] z-20 w-12 bg-linear-to-l from-secondary via-secondary/85 to-transparent"
        />
      )}

      {canScrollLeft && (
        <button
          type="button"
          onMouseEnter={onResetHover}
          onClick={() => onScrollCategories(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-1/2 z-40 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-white/45 text-secondary-foreground shadow transition-colors hover:bg-white/60 hover:text-primary">
          <ChevronLeft size={16} strokeWidth={2.75} />
        </button>
      )}
      {canScrollRight && (
        <button
          type="button"
          onMouseEnter={onResetHover}
          onClick={() => onScrollCategories(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-1/2 z-40 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-white/45 text-secondary-foreground shadow transition-colors hover:bg-white/60 hover:text-primary">
          <ChevronRight size={16} strokeWidth={2.75} />
        </button>
      )}
    </div>
  );
};
