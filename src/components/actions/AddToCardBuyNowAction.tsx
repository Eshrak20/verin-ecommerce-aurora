import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { cartApi, useAddToCartMutation } from "@/redux/api/cart.api";
import { ShoppingBag, ShoppingCart } from "lucide-react";
import React, { useRef, useState } from "react";
import { addGuestItem, isPositiveInteger, validateQuantity } from "@/lib/guestCart";
import { waitForCartSync } from "@/redux/cartSync";
import { store } from "@/redux/store";
import { useAppSelector } from "@/redux/hooks";
import type { ProductDetailVariant } from "@/types";
import { useNavigate } from "react-router";
import { toast } from "sonner";

interface AddToCardBuyNowActionProps {
  variant: ProductDetailVariant | undefined;
  slug: string;
  quantity: number;
  productName: string;
  disabled?: boolean;
}

export const AddToCardBuyNowAction: React.FC<AddToCardBuyNowActionProps> = ({
  variant,
  slug,
  quantity,
  productName,
  disabled = false,
}) => {
  const navigate = useNavigate();
  const [addToCart] = useAddToCartMutation();
  const [pendingAction, setPendingAction] = useState<"cart" | "buy" | null>(null);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const adding = useRef(false);
  const variantId = variant?.id;

  const handleAction = async (type: "cart" | "buy") => {
    if (!variantId || !isPositiveInteger(variantId) || adding.current) return;

    try {
      validateQuantity(variant, quantity);
      const item = { variant_id: variantId, quantity, slug };

      if (type === "buy" && !isAuthenticated) {
        navigate("/checkout", { state: { source: "buy-now", item } });
        return;
      }

      adding.current = true;
      setPendingAction(type);
      if (isAuthenticated) {
        await waitForCartSync();
        if (!store.getState().auth.isAuthenticated) return;
        const response = await addToCart({ variant_id: variantId, quantity }).unwrap();
        if (!response.success) throw new Error(response.message);
        if (!store.getState().auth.isAuthenticated) return;

        if (type === "buy") {
          const cartItem = response.data.items.find((entry) =>
            entry.variant?.id === variantId || entry.sku === variant?.sku,
          );
          if (!cartItem || !isPositiveInteger(cartItem.id)) {
            throw new Error("The item was added, but checkout could not select it. Open your cart to continue.");
          }
          await store.dispatch(cartApi.util.upsertQueryData("getCart", undefined, response));
          navigate("/checkout", { state: { source: "account-cart", selectedItemIds: [cartItem.id] } });
          return;
        }

        toast.success(response.message);
      } else {
        addGuestItem(item, variant);
        toast.success("Item added to cart.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      adding.current = false;
      setPendingAction(null);
    }
  };

  const isDisabled = disabled || pendingAction !== null || !variantId;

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
          {pendingAction === "cart" ? "Adding..." : "Add to Cart"}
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
          {pendingAction === "buy" ? "Opening checkout..." : "Buy Now"}
        </span>
      </Button>
    </div>
  );
};

export default AddToCardBuyNowAction;
