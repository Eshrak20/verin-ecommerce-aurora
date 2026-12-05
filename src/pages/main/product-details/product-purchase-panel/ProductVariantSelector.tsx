import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { ProductDetailVariant } from "@/types";
import { Check } from "lucide-react";
import React, { useMemo, useState } from "react";

interface ProductVariantSelectorProps {
  variants: ProductDetailVariant[];
  selectedVariantId: number | undefined;
  onVariantChange: (variant: ProductDetailVariant) => void;
}

const ProductVariantSelector: React.FC<ProductVariantSelectorProps> = ({
  variants,
  selectedVariantId,
  onVariantChange,
}) => {
  const attributeGroups = useMemo(() => {
    if (!variants || variants.length === 0) return [];

    const groups: Record<string, Set<string>> = {};
    variants.forEach((variant) => {
      variant.attributes.forEach((attr) => {
        if (!groups[attr.name]) {
          groups[attr.name] = new Set();
        }
        groups[attr.name].add(attr.value);
      });
    });

    return Object.entries(groups).map(([name, valuesSet]) => ({
      name,
      values: Array.from(valuesSet),
    }));
  }, [variants]);

  const selectedVariant = useMemo(
    () => variants.find((v) => v.id === selectedVariantId),
    [variants, selectedVariantId]
  );

  // Maintain interactive user attribute selections (Initially empty / unselected)
  const [selectedAttributes, setSelectedAttributes] = useState<
    Record<string, string>
  >({});

  if (!variants || variants.length <= 1) return null;

  // Handle clicking an attribute value
  const handleAttributeClick = (value: string, groupIndex: number) => {
    // If user changes a higher-level attribute (e.g., RAM), reset all lower-level attributes (e.g., Storage)
    const newAttributes: Record<string, string> = {};
    for (let i = 0; i <= groupIndex; i++) {
      const gName = attributeGroups[i].name;
      if (i === groupIndex) {
        newAttributes[gName] = value;
      } else if (selectedAttributes[gName]) {
        newAttributes[gName] = selectedAttributes[gName];
      }
    }

    setSelectedAttributes(newAttributes);

    // Check if all attribute groups have been selected to trigger variant change
    const isCompleteSelection = attributeGroups.every((g) => newAttributes[g.name]);

    if (isCompleteSelection) {
      const matchingVariant = variants.find((variant) =>
        variant.attributes.every(
          (attr) => newAttributes[attr.name] === attr.value
        )
      );

      if (matchingVariant) {
        onVariantChange(matchingVariant);
      }
    }
  };

  const hasMultipleAttributeOptions =
    attributeGroups.length > 0 &&
    attributeGroups.some((group) => group.values.length > 1);

  if (hasMultipleAttributeOptions) {
    return (
      <section className="space-y-4">
        {attributeGroups.map((group, groupIndex) => {
          const selectedValue = selectedAttributes[group.name];

          return (
            <div key={group.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold capitalize text-foreground">
                  {group.name}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.values.map((val) => {
                  const isSelected = selectedValue === val;
                  const isColorGroup = group.name.toLowerCase() === "color";

                  // Check if this option is available based on previous group selections
                  let isAvailable = true;
                  if (groupIndex > 0) {
                    // Check if any variant matches previous selections + this value
                    const testAttributes = {
                      ...selectedAttributes,
                      [group.name]: val,
                    };

                    isAvailable = variants.some((variant) =>
                      Object.entries(testAttributes).every(([k, v]) =>
                        variant.attributes.some(
                          (attr) => attr.name === k && attr.value === v
                        )
                      )
                    );
                  }

                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleAttributeClick(val, groupIndex)}
                      className={`relative flex items-center justify-center rounded-xl border text-xs font-medium transition-all ${isColorGroup
                          ? "size-9 rounded-full p-0.5"
                          : "px-4 py-2"
                        } ${!isAvailable
                          ? "cursor-not-allowed opacity-40 border-border/40 bg-muted/20 text-muted-foreground"
                          : isSelected
                            ? "border-primary bg-primary/10 text-primary shadow-xs ring-2 ring-primary/25"
                            : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/50"
                        }`}
                      title={!isAvailable ? "Combination not available" : val}
                    >
                      {isColorGroup ? (
                        <span
                          className="size-full rounded-full border border-black/10"
                          style={{ backgroundColor: val.toLowerCase() }}
                        />
                      ) : (
                        val
                      )}
                      {isSelected && !isColorGroup && isAvailable && (
                        <span className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {selectedVariant && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-white/40 bg-background/15 px-4 py-3 shadow-sm backdrop-blur-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
              <Check className="size-3" aria-hidden="true" />
              Selected
            </span>
            <span className="text-sm text-muted-foreground">
              Variant{" "}
              <span className="font-semibold text-foreground">
                {selectedVariant.attributes.map((a) => a.value).join(" / ")}
              </span>
            </span>
            <span className="font-bold text-primary">
              ৳{formatPrice(selectedVariant.sale_price)}
            </span>
            {selectedVariant.available_stock <= 0 && (
              <span className="text-xs font-semibold text-destructive">
                Out of stock
              </span>
            )}
          </div>
        )}
      </section>
    );
  }

  // Fallback: Default card grid view for simple or single-level variants
  return (
    <section className="space-y-3.5">
      <div>
        <h2 className="text-sm font-semibold text-foreground">
          Available Variants
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Select the option that works for you
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),12rem))] justify-start gap-2 sm:gap-2.5">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariantId;
          const hasDiscount = (variant.discount_percentage ?? 0) > 0;

          return (
            <Button
              key={variant.id}
              type="button"
              variant="outline"
              onClick={() => onVariantChange(variant)}
              aria-pressed={isSelected}
              className={`group/variant relative flex h-auto min-h-14 w-full min-w-0 flex-col items-start justify-between gap-1 whitespace-normal rounded-lg p-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:min-h-16 sm:gap-1.5 sm:p-2.5 ${isSelected
                  ? "border-primary bg-primary/5 shadow-sm hover:bg-primary/10"
                  : "border-border bg-card/50 hover:border-primary/50 hover:bg-card"
                }`}
            >
              <span className="flex w-full items-start justify-between gap-2 pr-4">
                <span className="flex min-w-0 flex-wrap gap-x-1.5 gap-y-0.5">
                  {variant.attributes.map((attribute) => (
                    <span
                      key={`${attribute.name}-${attribute.value}`}
                      className="text-[11px] font-medium leading-4 sm:text-xs"
                    >
                      <span className="text-muted-foreground">
                        {attribute.name}:
                      </span>{" "}
                      {attribute.value}
                    </span>
                  ))}
                </span>

                {isSelected && (
                  <span className="absolute right-2 top-2 grid size-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                )}
              </span>

              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-sm font-bold tracking-tight text-primary sm:text-base">
                  ৳{formatPrice(variant.sale_price)}
                </span>

                {hasDiscount && (
                  <span className="text-xs text-muted-foreground line-through">
                    ৳{formatPrice(variant.price)}
                  </span>
                )}
              </span>

              <span className="text-[10px] text-muted-foreground">
                {variant.available_stock > 0
                  ? `${variant.available_stock} available`
                  : "Out of stock"}
              </span>
            </Button>
          );
        })}
      </div>
    </section>
  );
};

export default ProductVariantSelector;