import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useAddToCartMutation } from "@/redux/api/cart.api";
import { ShoppingBag, ShoppingCart } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

interface AddToCardBuyNowActionProps {
  variantId: number | undefined;
  variantSku?: string;
  quantity: number;
  productName: string;
  disabled?: boolean;
}

export const AddToCardBuyNowAction: React.FC<AddToCardBuyNowActionProps> = ({
  variantId,
  variantSku,
  quantity,
  productName,
  disabled = false,
}) => {
  const navigate = useNavigate();
  const [addToCart, { isLoading }] = useAddToCartMutation();
  const [actionType, setActionType] = useState<"cart" | "buy" | null>(null);

  const handleAction = async (type: "cart" | "buy") => {
    if (!variantId) {
      toast.error("Please select a product variant.");
      return;
    }

    setActionType(type);

    try {
      const response = await addToCart({
        variant_id: variantId,
        quantity,
      }).unwrap();

      if (type === "buy") {
        // Buy Now হলে কার্ট পেজে নিয়ে যাবে এবং autoSelectVariantId স্টেট পাস করবে
        navigate("/dashboard/my-cart", {
          state: { autoSelectSku: variantSku },
        });
      } else {
        toast.success(response.message || "Item added to cart successfully.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setActionType(null);
    }
  };

  const isDisabled = disabled || isLoading || !variantId;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {/* Add to Cart Button (50% width) */}
      <Button
        type="button"
        onClick={() => handleAction("cart")}
        disabled={isDisabled}
        title={!variantId ? "Please select a variant" : "Add to cart"}
        aria-label={`Add ${productName} to cart`}
        className="group/cart-action flex h-12 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-button-primary px-3 text-xs font-semibold text-button-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-button-primary/90 hover:shadow-md disabled:opacity-50 sm:text-sm"
      >
        <ShoppingCart
          className="size-4 shrink-0 transition-transform duration-200 group-hover/cart-action:-translate-y-0.5 sm:size-4.5"
          aria-hidden="true"
        />
        <span className="truncate">
          {isLoading && actionType === "cart" ? "Adding..." : "Add to Cart"}
        </span>
      </Button>

      {/* Buy Now Button (50% width) */}
      <Button
        type="button"
        onClick={() => handleAction("buy")}
        disabled={isDisabled}
        title={!variantId ? "Please select a variant" : "Buy now"}
        aria-label={`Buy ${productName} now`}
        className="group/buy-action flex h-12 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-md disabled:opacity-50 sm:text-sm"
      >
        <ShoppingBag
          className="size-4 shrink-0 transition-transform duration-200 group-hover/buy-action:-translate-y-0.5 sm:size-4.5"
          aria-hidden="true"
        />
        <span className="truncate">
          {isLoading && actionType === "buy" ? "Processing..." : "Buy Now"}
        </span>
      </Button>
    </div>
  );
};

export default AddToCardBuyNowAction;