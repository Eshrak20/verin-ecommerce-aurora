import AddToCardBuyNowAction from "@/components/actions/AddToCardBuyNowAction";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/hooks/useWishlist";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { formatPrice } from "@/lib/utils";
import type { ProductDetailVariant, ProductDetails } from "@/types";
import { Heart, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ProductDetailsInfo from "./ProductDetailsInfo";
import ProductDetailsVariantDet from "./ProductDetailsVariantDet";
import ProductVariantSelector from "./ProductVariantSelector";

interface ProductPurchasePanelProps {
  product: ProductDetails;
  selectedVariant: ProductDetailVariant | undefined;
  onVariantChange: (variantId: number) => void;
}

const ProductPurchasePanel = ({
  product,
  selectedVariant,
  onVariantChange,
}: ProductPurchasePanelProps) => {
  const {
    toggleWishlist,
    isWishlisted,
    isLoading: isWishlistLoading,
  } = useWishlist({ loadProducts: true });

  const [quantity, setQuantity] = useState(
    selectedVariant?.minimum_sale_quantity ?? 1
  );
  const [quantityInput, setQuantityInput] = useState(
    String(selectedVariant?.minimum_sale_quantity ?? 1)
  );

  const [copied, setCopied] = useState(false);

  const variant = selectedVariant;

  const availableStock = variant?.available_stock ?? 0;
  const increment = variant?.sale_quantity_increment ?? 1;
  const minimumQuantity = variant?.minimum_sale_quantity ?? 1;

  const handleAddToWishlist = async () => {
    try {
      const response = await toggleWishlist(product);
      toast.success(response?.message || "Wishlist updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const incrementQuantity = () => {
    if (!variant || availableStock <= 0) return;

    const nextQuantity = Math.min(availableStock, quantity + increment);
    setQuantity(nextQuantity);
    setQuantityInput(String(nextQuantity));
  };

  const decrementQuantity = () => {
    const nextQuantity = Math.max(minimumQuantity, quantity - increment);
    setQuantity(nextQuantity);
    setQuantityInput(String(nextQuantity));
  };

  const handleQuantityInput = (value: string) => {
    setQuantityInput(value);
    if (!variant || value === "") return;

    const parsedQuantity = Number(value);
    if (!Number.isFinite(parsedQuantity)) return;

    const steppedQuantity =
      minimumQuantity +
      Math.floor((parsedQuantity - minimumQuantity) / increment) * increment;

    setQuantity(
      Math.min(availableStock, Math.max(minimumQuantity, steppedQuantity))
    );
  };

  const handleVariantSelection = (item: ProductDetailVariant) => {
    onVariantChange(item.id);
    const nextQuantity = item.minimum_sale_quantity || 1;
    setQuantity(nextQuantity);
    setQuantityInput(String(nextQuantity));
    setCopied(false);
  };

  return (
    <div className="min-w-0 space-y-5">
      <ProductDetailsInfo
        product={product}
        variant={variant}
        availableStock={availableStock}
        copied={copied}
        setCopied={setCopied}
      />

      <ProductVariantSelector
        variants={product.variants}
        selectedVariantId={variant?.id}
        onVariantChange={handleVariantSelection}
      />

      <ProductDetailsVariantDet
        productDeliveryCharge={product.delivery_charge}
        variant={variant}
      />

      <section className="space-y-4 rounded-xl border border-white/40 bg-background/15 p-4 shadow-sm backdrop-blur-xl sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Quantity</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Choose how many you need
            </p>
          </div>
          {variant && (
            <p className="text-right text-sm text-muted-foreground">
              Subtotal
              <span className="ml-2 text-lg font-bold text-primary">
                ৳{formatPrice(variant.sale_price * quantity)}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 shrink-0 items-center rounded-lg border border-white/40 bg-background/15 shadow-sm backdrop-blur-xl">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-10 rounded-l-lg rounded-r-none"
              onClick={decrementQuantity}
              disabled={!variant || quantity <= minimumQuantity}
              aria-label="Decrease quantity"
            >
              <Minus className="size-4" />
            </Button>

            <input
              type="number"
              inputMode="numeric"
              min={minimumQuantity}
              max={availableStock}
              step={increment}
              value={quantityInput}
              onChange={(event) =>
                handleQuantityInput(event.currentTarget.value)
              }
              onBlur={() => {
                const parsedQuantity = Number(quantityInput);
                const validQuantity =
                  quantityInput !== "" && Number.isFinite(parsedQuantity)
                    ? parsedQuantity
                    : minimumQuantity;
                const steppedQuantity =
                  minimumQuantity +
                  Math.floor((validQuantity - minimumQuantity) / increment) *
                  increment;
                const normalizedQuantity = Math.min(
                  availableStock,
                  Math.max(minimumQuantity, steppedQuantity)
                );

                setQuantity(normalizedQuantity);
                setQuantityInput(String(normalizedQuantity));
              }}
              disabled={!variant || availableStock <= 0}
              aria-label="Quantity"
              className="w-12 appearance-none bg-transparent text-center text-sm font-semibold tabular-nums outline-none disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-10 rounded-l-none rounded-r-lg"
              onClick={incrementQuantity}
              disabled={
                !variant ||
                availableStock <= 0 ||
                quantity + increment > availableStock
              }
              aria-label="Increase quantity"
            >
              <Plus className="size-4" />
            </Button>
          </div>

          <div className="flex w-full min-w-0 gap-2 sm:flex-1">
            {/* Add to Cart & Buy Now 50/50 Action Component */}
            <AddToCardBuyNowAction
              variant={variant}
              slug={product.slug}
              quantity={quantity}
              productName={product.name}
              disabled={!variant || availableStock <= 0}
            />

            <Button
              type="button"
              variant="outline"
              onClick={handleAddToWishlist}
              disabled={isWishlistLoading}
              aria-label={isWishlisted(product.id) ? "Remove from wishlist" : "Add to wishlist"}
              title={isWishlisted(product.id) ? "Remove from wishlist" : "Add to wishlist"}
              className="h-12 w-12 shrink-0 rounded-lg border-white/40 bg-background/15 shadow-sm backdrop-blur-xl hover:bg-background/30"
            >
              <Heart
                className={`size-6 ${isWishlisted(product.id) ? "fill-current text-primary" : ""}`}
              />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductPurchasePanel;
