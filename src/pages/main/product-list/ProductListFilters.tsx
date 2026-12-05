import PriceRangeSlider from "@/components/common/PriceRangeSlider";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import React from "react";

export interface FilterOptionGroup {
  id: number | string;
  name: string;
  options: string[];
}

interface ProductListFiltersProps {
  filters?: FilterOptionGroup[];
  priceRange?: { min: number; max: number };
  isLoading?: boolean;
  selectedAttributes: Record<string, string[]>;
  minPrice?: string;
  maxPrice?: string;
  onAttributeChange: (attributeId: string, value: string, checked: boolean) => void;
  onPriceChange: (min: string, max: string) => void;
  onClearFilters: () => void;
}

const ProductListFilters: React.FC<ProductListFiltersProps> = ({
  filters = [],
  priceRange,
  isLoading = false,
  selectedAttributes,
  minPrice,
  maxPrice,
  onAttributeChange,
  onPriceChange,
  onClearFilters,
}) => {
  const hasActiveFilters =
    Object.keys(selectedAttributes).length > 0 || Boolean(minPrice || maxPrice);

  return (
    <aside
      aria-label="Product filters"
      className="space-y-6 rounded-xl border border-border/70 bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-foreground">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Clear filters
        </button>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading filters"
          className="animate-pulse space-y-5"
        >
          <div className="space-y-3 border-b border-border/60 pb-5">
            <div className="h-3 w-20 rounded bg-muted" />
            <div className="h-2 w-full rounded-full bg-muted" />
            <div className="flex justify-between">
              <div className="h-6 w-12 rounded-md bg-muted" />
              <div className="h-6 w-12 rounded-md bg-muted" />
            </div>
          </div>
          {[0, 1, 2].map((group) => (
            <div
              key={group}
              className="space-y-3 border-b border-border/60 pb-5 last:border-b-0"
            >
              <div className="h-3 w-16 rounded bg-muted" />
              {[0, 1, 2].map((option) => (
                <div key={option} className="flex items-center gap-2.5">
                  <div className="size-4 rounded border border-border bg-muted" />
                  <div
                    className={`h-3 rounded bg-muted ${option === 1 ? "w-20" : "w-14"}`}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Two-Sided Price Range Slider */}
          {priceRange && (
            <div className="border-b border-border/60 pb-5">
              <PriceRangeSlider
                key={`${priceRange.min}:${priceRange.max}:${minPrice ?? ""}:${maxPrice ?? ""}`}
                min={priceRange.min}
                max={priceRange.max}
                currentMin={minPrice}
                currentMax={maxPrice}
                onPriceChange={onPriceChange}
              />
            </div>
          )}

          {/* Dynamic Attribute Filters */}
          {filters.map((group) => {
            const attributeIdStr = String(group.id);
            const currentSelectedValues = selectedAttributes[attributeIdStr] || [];

            return (
              <div key={group.id} className="space-y-3 border-b border-border/60 pb-5 last:border-b-0 last:pb-0">
                <h3 className="text-xs font-bold uppercase tracking-wide text-foreground">
                  {group.name}
                </h3>
                <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                  {group.options.map((optionValue) => {
                    const isChecked = currentSelectedValues.includes(optionValue);

                    return (
                      <label
                        key={optionValue}
                        className="flex cursor-pointer items-center gap-2.5 text-xs text-foreground/80 hover:text-foreground"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) =>
                            onAttributeChange(attributeIdStr, optionValue, e.target.checked)
                          }
                          className="size-4 cursor-pointer rounded border-border accent-primary text-primary focus:ring-primary/20"
                        />
                        <span className="truncate">{optionValue}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filters.length === 0 && !priceRange && (
            <p className="text-xs leading-5 text-muted-foreground">
              No filters available for this category.
            </p>
          )}
        </>
      )}
    </aside>
  );
};

export default ProductListFilters;