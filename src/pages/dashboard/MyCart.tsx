import OrderSummary from "@/components/common/OrderSummary";
import BrandImage from "@/components/shared/BrandImage";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { formatPrice, getStorageUrl } from "@/lib/utils";
import {
  useClearCartMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/redux/api/cart.api";
import { useCart, useCartProducts } from "@/hooks/useCart";
import { describeGuestItem, selectedShipping, updateGuestCart, validateQuantity } from "@/lib/guestCart";
import { synchronizeGuestCart } from "@/redux/cartSync";
import { store } from "@/redux/store";
import type { CartItem } from "@/types/cart.types";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import Swal from "sweetalert2";

export const MyCart: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, guestItems, cartData, query, count } = useCart();
  const { products, isLoading } = useCartProducts(isAuthenticated ? [] : guestItems);
  const [removeCartItem, { isLoading: isRemovingItem }] = useRemoveCartItemMutation();
  const [clearCart, { isLoading: isClearingCart }] = useClearCartMutation();
  const [updateCartItem, { isLoading: isUpdating }] = useUpdateCartItemMutation();
  const updating = useRef(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const busy = isSyncing || isUpdating || isRemovingItem || isClearingCart || query.isFetching;
  const cartItems = isAuthenticated ? cartData?.items ?? [] :
    guestItems.map((item) => describeGuestItem(item, products?.get(item.slug)));
  const [selection, setSelectedItemIds] = useState<number[]>([]);
  const selectedItems = cartItems.filter((item) => selection.includes(item.id));
  const selectedItemIds = selectedItems.map((item) => item.id);

  const handleToggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedItemIds(cartItems.map((item) => item.id));
    } else {
      setSelectedItemIds([]);
    }
  };

  const handleToggleSelectItem = (id: number) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const isAllSelected = cartItems.length > 0 && selectedItemIds.length === cartItems.length;

  const selectedSubtotal = selectedItems.reduce((total, item) => total + item.subtotal, 0);
  const selectedTotalQuantity = selectedItems.reduce((total, item) => total + item.quantity, 0);
  const selectedShippingFee = isAllSelected && cartData
    ? cartData.delivery_charge.inside_dhaka : selectedShipping(selectedItems, "inside_dhaka");

  const changeQuantity = async (item: CartItem, direction: number) => {
    if (updating.current || busy) return;
    updating.current = true;
    try {
      if (isAuthenticated) {
        await updateCartItem({ cartItemId: item.id, quantity: item.quantity + direction }).unwrap();
      } else {
        const variant = products?.get(item.product?.slug ?? "")?.variants.find((entry) => entry.id === item.id);
        const quantity = item.quantity + direction * (variant?.sale_quantity_increment ?? 1);
        validateQuantity(variant, quantity);
        updateGuestCart((items) => items.map((entry) =>
          entry.variant_id === item.id ? { ...entry, quantity } : entry));
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      updating.current = false;
    }
  };

  const handleRemoveItem = (item: CartItem) => {
    const productName = item.product_name || item.product?.name || "Item";
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to remove "${productName}" from your cart?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, remove it!",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        popup: "rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl",
        title: "text-xl font-bold text-foreground",
        htmlContainer: "text-sm text-muted-foreground mt-2",
        icon: "swal2-icon-primary",
        actions: "flex items-center justify-center gap-3 mt-6 w-full",
        confirmButton:
          "rounded-lg bg-destructive px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive/30",
        cancelButton:
          "rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/30",
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = isAuthenticated ? await removeCartItem(item.id).unwrap() : undefined;
          if (!isAuthenticated) updateGuestCart((items) => items.filter((entry) => entry.variant_id !== item.id));
          setSelectedItemIds((prev) => prev.filter((id) => id !== item.id));
          toast.success(response?.message || "Item removed from cart successfully.");
        } catch (error) {
          toast.error(getApiErrorMessage(error));
        }
      }
    });
  };

  const handleClearCart = () => {
    Swal.fire({
      title: "Clear entire cart?",
      text: "Are you sure you want to remove all items from your cart?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, clear cart!",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        popup: "rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl",
        title: "text-xl font-bold text-foreground",
        htmlContainer: "text-sm text-muted-foreground mt-2",
        icon: "swal2-icon-primary",
        actions: "flex items-center justify-center gap-3 mt-6 w-full",
        confirmButton:
          "rounded-lg bg-destructive px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive/30",
        cancelButton:
          "rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/30",
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = isAuthenticated ? await clearCart().unwrap() : undefined;
          if (!isAuthenticated) updateGuestCart(() => []);
          setSelectedItemIds([]);
          toast.success(response?.message || "Cart cleared successfully.");
        } catch (error) {
          toast.error(getApiErrorMessage(error));
        }
      }
    });
  };

  const handleProceedToCheckout = () => {
    if (selectedItemIds.length === 0) {
      toast.error("Please select at least one item to proceed to checkout.");
      return;
    }
    navigate("/checkout", { state: { source: isAuthenticated ? "account-cart" : "guest-cart", selectedItemIds } });
  };

  if (isLoading || (isAuthenticated && query.isLoading)) {
    return <BrandLoadingScreen />;
  }

  if (isAuthenticated && query.isError) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-8 text-center text-sm text-destructive">
        Unable to load your cart items. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          My Cart
        </h1>
        {cartItems.length > 0 && (
          <div className="flex items-center gap-3">
            <p className="text-xs text-muted-foreground sm:text-sm">
              Total Items: <span className="font-semibold text-foreground">{cartItems.length}</span> ({count} qty)
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={handleClearCart}
              className="flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
            >
              <Trash2 className="size-3.5" />
              <span>Clear Cart</span>
            </button>
          </div>
        )}
      </div>

      {isAuthenticated && guestItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3 text-sm">
          <p>Some items from your guest cart are waiting to be added.</p>
          <button type="button" disabled={busy} className="font-semibold text-primary disabled:opacity-50"
            onClick={async () => {
              setIsSyncing(true);
              await synchronizeGuestCart(store.dispatch, store.getState);
              setIsSyncing(false);
            }}>
            {isSyncing ? "Syncing…" : "Sync guest cart"}
          </button>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-8 text-center">
          <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-muted">
            <ShoppingCart className="size-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            Your cart is empty
          </h3>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Explore products and add items to your cart to checkout later.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Cart Items List */}
          <div className="space-y-4 lg:col-span-2">
            {/* Select All Bar */}
            <div className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-3">
              <label className="flex items-center gap-3 cursor-pointer text-xs sm:text-sm font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={handleToggleSelectAll}
                  className="size-4 rounded border-border text-primary focus:ring-primary"
                />
                <span>SELECT ALL ({cartItems.length} ITEM(S))</span>
              </label>
            </div>

            {cartItems.map((item: CartItem) => {
              const variantImage =
                item.image ||
                getStorageUrl(item.variant?.images?.[0]);

              const productName = item.product_name || item.product?.name || "Product";
              const isSelected = selectedItemIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${isSelected ? "border-primary/60 bg-primary/5" : "border-border/75"
                    }`}
                >
                  <div className="flex items-center gap-3.5">
                    {/* Item Checkbox */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelectItem(item.id)}
                      aria-label={`Select ${productName}`}
                      className="size-4 shrink-0 rounded border-border text-primary focus:ring-primary cursor-pointer"
                    />

                    {/* Product Image */}
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border/50 bg-white p-1 sm:size-24">
                      <BrandImage
                        src={variantImage}
                        alt={productName}
                        className="size-full object-contain"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="space-y-1 pr-6 sm:pr-0">
                      <h3 className="text-xs font-semibold text-foreground sm:text-sm line-clamp-2">
                        {productName}
                      </h3>

                      {item.variant_name && (
                        <p className="text-[11px] text-muted-foreground font-medium">
                          Variant: <strong className="text-foreground">{item.variant_name}</strong>
                        </p>
                      )}
                      {item.variant?.attributes && item.variant.attributes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                          {item.variant.attributes.map((attr, idx) => (
                            <span key={idx} className="rounded bg-muted px-1.5 py-0.5">
                              {attr?.attribute}: <strong className="text-foreground">{attr?.value}</strong>
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-muted-foreground">
                        Unit Price: ৳{formatPrice(item.unit_price)}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Stepper & Subtotal */}
                  <div className="flex items-center justify-between border-t border-border/50 pt-3 sm:flex-col sm:items-end sm:gap-2 sm:border-t-0 sm:pt-0">
                    <div className="flex items-center gap-3">
                      <div className="text-sm font-bold text-primary sm:text-base">
                        ৳{formatPrice(item.subtotal)}
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRemoveItem(item)}
                        aria-label={`Remove ${productName} from cart`}
                        className="flex size-7 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center rounded-lg border border-border bg-background shadow-2xs">
                      <button
                        type="button"
                        disabled={busy || item.quantity <= 1}
                        onClick={() => changeQuantity(item, -1)}
                        className="flex size-7 items-center justify-center rounded-l-lg text-foreground transition-colors hover:bg-muted disabled:opacity-40 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="size-3.5" />
                      </button>

                      <span className="w-8 text-center text-xs font-semibold tabular-nums text-foreground">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => changeQuantity(item, 1)}
                        className="flex size-7 items-center justify-center rounded-r-lg text-foreground transition-colors hover:bg-muted disabled:opacity-40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart Summary Card */}
          <div className="lg:col-span-1">
            <OrderSummary
              subtotal={selectedSubtotal}
              totalItemsCount={selectedTotalQuantity}
              shippingFee={selectedShippingFee}
              onActionClick={handleProceedToCheckout}
              actionButtonText="PROCEED TO CHECKOUT"
              isActionDisabled={busy || selectedItemIds.length === 0}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCart;