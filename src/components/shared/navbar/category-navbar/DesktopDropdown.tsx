import { formatUrlSlug } from "@/lib/utils";
import type { NavbarCategory } from "@/types";
import { ChevronRight } from "lucide-react";
import React from "react";
import { Link } from "react-router";

interface DesktopDropdownProps {
  category: NavbarCategory;
  activeHoverSubCategory: number | null;
  dropdownPosition: { left: number; top: number };
  brandDropdownPosition: { left: number; top: number };
  onOpenBrandMenu: (
    event: React.MouseEvent<HTMLLIElement>,
    subCategory: NavbarCategory["sub_categories"][number],
  ) => void;
}

export const DesktopDropdown: React.FC<DesktopDropdownProps> = ({
  category,
  activeHoverSubCategory,
  dropdownPosition,
  brandDropdownPosition,
  onOpenBrandMenu,
}) => {
  if (!category.sub_categories.length) return null;

  const activeSubCategory = category.sub_categories.find(
    (sub) => sub.id === activeHoverSubCategory,
  );

  return (
    <>
      {/* Sub-categories Dropdown */}
      <div
        className="absolute z-50 w-60 rounded-b-md border border-border bg-secondary py-2 shadow-xl"
        style={{ left: dropdownPosition.left, top: dropdownPosition.top }}>
        <div className="-mt-2 mb-1 h-0.5 bg-primary" />
        <ul className="divide-y divide-border">
          {category.sub_categories.map((subCategory) => (
            <li
              key={subCategory.id}
              onMouseEnter={(e) => onOpenBrandMenu(e, subCategory)}>
              <Link
                to={`/${formatUrlSlug(category.name)}/${formatUrlSlug(subCategory.name)}`}
                className={`flex items-center justify-between px-4 py-2 text-[13px] transition-colors hover:bg-muted hover:text-primary ${
                  activeHoverSubCategory === subCategory.id
                    ? "bg-muted text-primary"
                    : "text-secondary-foreground"
                }`}>
                <span>{subCategory.name}</span>
                <ChevronRight size={13} />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Brands Dropdown */}
      {activeHoverSubCategory !== null &&
        activeSubCategory?.brands &&
        activeSubCategory.brands.length > 0 && (
          <div
            className="absolute z-50 w-52 rounded-md border border-border bg-secondary py-2 shadow-xl"
            style={{
              left: brandDropdownPosition.left,
              top: brandDropdownPosition.top,
            }}>
            <p className="border-b border-border px-4 pb-2 text-[11px] font-bold uppercase tracking-wider text-primary">
              Brands
            </p>
            <ul className="max-h-[75vh] overflow-y-auto">
              {activeSubCategory.brands.map((brand) => (
                <li key={brand.id}>
                  <Link
                    to={`/${formatUrlSlug(category.name)}/${formatUrlSlug(activeSubCategory.name)}/${formatUrlSlug(brand.name)}`}
                    className="block px-4 py-2 text-[13px] text-secondary-foreground transition-colors hover:bg-muted hover:text-primary">
                    {brand.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
    </>
  );
};
