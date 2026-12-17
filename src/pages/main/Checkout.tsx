import OrderSummary from "@/components/common/OrderSummary";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { formatPrice } from "@/lib/utils";
import { useGetMyProfileQuery } from "@/redux/api";
import { useCart, useCartProducts } from "@/hooks/useCart";
import {
  describeGuestItem, isPositiveInteger, selectedShipping, removeGuestQuantities, validateQuantity,
  type GuestCartItem,
} from "@/lib/guestCart";
import { useCreateOrderMutation, useGetCheckoutPaymentMethodsQuery } from "@/redux/api/order.api";
import { productApi } from "@/redux/api/product.api";
import { store } from "@/redux/store";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import type { CreateOrderRequest, OrderData } from "@/types/order.types";
import { useRef, useState, type ChangeEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import Swal from "sweetalert2";

const paymentOptions = [
  { method: "cod", label: "Cash on Delivery (COD)" },
  { method: "sslcommerz", label: "Online Payment (SSLCommerz)" },
  { method: "manual", label: "Manual Payment" },
] as const;

const onlinePaymentMode = (import.meta.env.VITE_ONLINE_PAYMENT_METHODS ?? "manual").trim().toLowerCase();
const visiblePaymentOptions = paymentOptions.filter(({ method }) =>
  method === "cod" || onlinePaymentMode === "both" || method === onlinePaymentMode,
);

const inputClass = "mt-1 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-normal focus:outline-none focus:ring-1 focus:ring-primary";

export const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const authenticatedUserId = useAppSelector((state) => state.auth.user?.id);
  const { isAuthenticated, cartData, guestItems, query } = useCart();
  const source = location.state?.source;
  const accountCheckout = source === "account-cart" && isAuthenticated;
  const cartPath = isAuthenticated ? "/dashboard/my-cart" : "/cart";
  const rawIds: unknown = location.state?.selectedItemIds;
  const selectedIds = Array.isArray(rawIds) ? [...new Set(rawIds.filter(isPositiveInteger))] : [];
  const instantItem: GuestCartItem | undefined = location.state?.item;
  const localItems = source === "buy-now" && !isAuthenticated && instantItem && isPositiveInteger(instantItem.variant_id) &&
    isPositiveInteger(instantItem.quantity) && typeof instantItem.slug === "string" && instantItem.slug
    ? [instantItem]
    : source === "guest-cart" && !isAuthenticated
      ? guestItems.filter((item) => selectedIds.includes(item.variant_id)) : [];
  const { products, isLoading: productsLoading } = useCartProducts(localItems);
  const { currentData: profileResponse } = useGetMyProfileQuery(undefined, { skip: !isAuthenticated });
  const { data: methodsResponse, isError: paymentMethodsError } = useGetCheckoutPaymentMethodsQuery();
  const paymentMethods = methodsResponse?.data;
  const availablePaymentOptions = visiblePaymentOptions.filter(({ method }) => paymentMethods?.[method]?.enabled);
  const [createOrder] = useCreateOrderMutation();
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const placingOrder = useRef(false);
  const [placedOrder, setConfirmation] = useState<OrderData>();
  const confirmation: Pick<OrderData, "order_number" | "currency" | "pricing"> | undefined =
    placedOrder ?? location.state?.confirmation;

  const selectedItems = accountCheckout
    ? (cartData?.items ?? []).filter((item) => selectedIds.includes(item.id))
    : localItems.map((item) => describeGuestItem(item, products?.get(item.slug)));
  const selectionIsValid = selectedItems.length > 0 && (source === "buy-now" || selectedItems.length === selectedIds.length);
  const subtotal = selectedItems.reduce((total, item) => total + item.subtotal, 0);
  const totalQuantity = selectedItems.reduce((total, item) => total + item.quantity, 0);
  const delivery = accountCheckout && cartData?.items.length === selectedItems.length ? cartData.delivery_charge : undefined;
  const insideDhakaFee = delivery?.inside_dhaka ?? selectedShipping(selectedItems, "inside_dhaka");
  const outsideDhakaFee = delivery?.outside_dhaka ?? selectedShipping(selectedItems, "outside_dhaka");

  const user = isAuthenticated ? profileResponse?.data?.user : undefined;
  const defaults = {
    customer_name: user?.name ?? "",
    customer_email: user?.email ?? "",
    customer_phone: user?.profile?.phone ?? "",
    address: user?.profile?.address_line_1 || user?.profile?.address_line_2 || "",
    city: user?.profile?.city || "Dhaka",
    district: user?.profile?.state || "Dhaka",
    delivery_area: "inside_dhaka",
    payment_method: "cod",
    payment_provider: "",
    transaction_id: "",
    customer_note: "",
    coupon_code: "",
  };
  const [edits, setEdits] = useState<Partial<typeof defaults>>({});
  const formData = { ...defaults, ...edits };
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setEdits((previous) => ({ ...previous, [name]: value }));
  };

  const isSslCommerz = formData.payment_method === "sslcommerz";
  const emailField = (
    <label className="block text-xs font-semibold text-foreground">
      {isSslCommerz ? "Email address for SSLCommerz *" : "Email address"}
      <input
        type="email"
        name="customer_email"
        required={isSslCommerz}
        maxLength={255}
        autoComplete="email"
        placeholder="Enter your email"
        value={formData.customer_email}
        onChange={handleChange}
        className={inputClass}
      />
    </label>
  );

  let cartValidationError = "";
  if (localItems.length > 50) cartValidationError = "Select up to 50 items per order.";
  if (!productsLoading) {
    try {
      localItems.forEach((item) => validateQuantity(
        products?.get(item.slug)?.variants.find((variant) => variant.id === item.variant_id),
        item.quantity,
      ));
    } catch (error) {
      cartValidationError = getApiErrorMessage(error);
    }
  }

  const handlePlaceOrder = async () => {
    if (placingOrder.current || confirmation || !selectionIsValid ||
        cartValidationError || !form.current?.reportValidity()) return;

    const payment = availablePaymentOptions.find(({ method }) => method === formData.payment_method)?.method;
    const deliveryArea = formData.delivery_area;
    const address = {
      address: formData.address.trim(),
      city: formData.city.trim(),
      district: formData.district.trim(),
    };
    if (!formData.customer_name.trim() || !formData.customer_phone.trim() ||
        Object.values(address).some((value) => !value) || !payment ||
        !paymentMethods?.[payment].enabled ||
        (deliveryArea !== "inside_dhaka" && deliveryArea !== "outside_dhaka")) {
      toast.error("Complete the required customer, delivery and payment fields.");
      return;
    }

    const provider = formData.payment_provider;
    const transactionId = formData.transaction_id.trim();
    if (payment === "manual" && (!Object.hasOwn(paymentMethods.manual.providers, provider) || !transactionId)) {
      toast.error("Select a payment provider and enter the transaction ID.");
      return;
    }

    const couponCode = formData.coupon_code.trim();
    const payload: CreateOrderRequest = {
      customer_name: formData.customer_name.trim(),
      customer_email: formData.customer_email.trim() || undefined,
      customer_phone: formData.customer_phone.trim(),
      shipping_address: address,
      delivery_area: deliveryArea,
      payment_method: payment,
      ...(payment === "manual" && { payment_provider: provider, transaction_id: transactionId }),
      customer_note: formData.customer_note.trim() || undefined,
      ...(accountCheckout
        ? { cart_item_ids: selectedItems.map((item) => item.id), ...(couponCode && { coupon_code: couponCode }) }
        : { items: localItems.map(({ variant_id, quantity }) => ({ variant_id, quantity })) }),
    };

    placingOrder.current = true;
    setIsCreatingOrder(true);
    try {
      if (localItems.length) {
        const freshProducts = new Map(await Promise.all([...new Set(localItems.map((item) => item.slug))]
          .map(async (slug) => {
            const { data } = await dispatch(productApi.endpoints.getProductDetails.initiate(slug, {
              subscribe: false, forceRefetch: true,
            })).unwrap();
            return [slug, data] as const;
          })));
        localItems.forEach((item) => validateQuantity(
          freshProducts.get(item.slug)?.variants.find((variant) => variant.id === item.variant_id),
          item.quantity,
        ));
      }

      if (store.getState().auth.user?.id !== authenticatedUserId) throw new Error("Your session changed. Reopen checkout and try again.");
      const response = await createOrder(payload).unwrap();
      if (!response.success) throw new Error(response.message);
      setConfirmation(response.data);
      if (source === "guest-cart") {
        try {
          removeGuestQuantities(localItems);
        } catch {
          toast.error("Order placed, but the guest cart could not be updated.");
        }
      }

      if (payment === "sslcommerz") {
        const redirectUrl = response.data.payment_redirect_url;
        if (!redirectUrl) {
          await Swal.fire({
            icon: "error",
            title: "SSLCommerz could not open",
            text: `Order ${response.data.order_number} was placed. Use your order reference to check its payment status before placing another order.`,
          });
          return;
        }
        const gateway = new URL(redirectUrl);
        if (gateway.protocol !== "https:") {
          throw new Error("The payment server returned an invalid gateway URL.");
        }
        try {
          sessionStorage.setItem("pending_payment_order_number", response.data.order_number);
        } catch {
          // Continue to the gateway if session storage is unavailable.
        }
        window.location.assign(gateway.href);
        return;
      }

      toast.success(response.message || "Order placed successfully!");
      if (accountCheckout) {
        navigate(`/dashboard/my-orders/${response.data.order_number}`, { replace: true });
      } else {
        navigate("/checkout", { replace: true, state: {
          confirmation: {
            order_number: response.data.order_number,
            currency: response.data.currency,
            pricing: { total_amount: response.data.pricing.total_amount },
          },
        } });
      }
    } catch (error) {
      const message = getApiErrorMessage(error);
      if (payment === "sslcommerz") {
        const status = typeof error === "object" && error !== null && "status" in error ? error.status : undefined;
        const mayHaveCreatedOrder = status === "FETCH_ERROR" || status === "TIMEOUT_ERROR" ||
          status === "PARSING_ERROR" || (typeof status === "number" && status >= 500);
        await Swal.fire({
          icon: "error",
          title: "Could not continue to SSLCommerz",
          text: mayHaveCreatedOrder
            ? `${message} An order may already exist. ${isAuthenticated ? "Check My Orders" : "Contact support to check your order status"} before trying again.`
            : message,
        });
      } else {
        toast.error(message);
      }
    } finally {
      placingOrder.current = false;
      setIsCreatingOrder(false);
    }
  };

  if (!confirmation && (productsLoading || (accountCheckout && query.isLoading))) {
    return <BrandLoadingScreen />;
  }

  if (confirmation) {
    return (
      <div className="mx-auto max-w-4xl space-y-3 px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Order placed</h1>
        <p>Order number {confirmation.order_number}</p>
        <p>Total {confirmation.currency} {formatPrice(confirmation.pricing.total_amount)}</p>
        <Link to="/" className="font-semibold text-primary">Continue shopping</Link>
      </div>
    );
  }

  if (accountCheckout && query.isError) {
    return <p role="alert" className="p-8 text-center text-destructive">Unable to load the cart for checkout.</p>;
  }

  if (!selectionIsValid) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-foreground">No items selected for checkout</h2>
        <p className="mt-2 text-sm text-muted-foreground">Please select items from your cart before checking out.</p>
        <button
          type="button"
          onClick={() => navigate(cartPath)}
          className="mt-6 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground cursor-pointer"
        >
          Return to Cart
        </button>
      </div>
    );
  }


  return (
    <form ref={form} onSubmit={(event) => { event.preventDefault(); void handlePlaceOrder(); }} className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground mb-6">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Billing Details Form */}
        <div className="lg:col-span-2 space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-lg font-bold text-foreground border-b border-border/60 pb-3">
            Billing Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Your Name *</label>
              <input
                type="text"
                name="customer_name"
                maxLength={255}
                required
                placeholder="Enter your full name"
                value={formData.customer_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            {!isSslCommerz && emailField}
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Mobile Number *</label>
              <input
                type="text"
                name="customer_phone"
                maxLength={30}
                required
                placeholder="01700000000"
                value={formData.customer_phone}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Full Address *</label>
            <textarea
              name="address"
              required
              rows={3}
              placeholder="House, Road, Area, Mohammadpur"
              value={formData.address}
              onChange={handleChange}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold">
              City *
              <input name="city" required value={formData.city} onChange={handleChange} className={inputClass} />
            </label>
            <label className="text-xs font-semibold">
              District *
              <input name="district" required value={formData.district} onChange={handleChange} className={inputClass} />
            </label>
          </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-2">Select Delivery Area *</label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 text-sm ${formData.delivery_area === "inside_dhaka" ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery_area"
                      value="inside_dhaka"
                      checked={formData.delivery_area === "inside_dhaka"}
                      onChange={handleChange}
                    />
                    <span>Inside Dhaka City</span>
                  </div>
                  <span className="font-bold text-primary">৳{insideDhakaFee}</span>
                </label>

                <label className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 text-sm ${formData.delivery_area === "outside_dhaka" ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery_area"
                      value="outside_dhaka"
                      checked={formData.delivery_area === "outside_dhaka"}
                      onChange={handleChange}
                    />
                    <span>Outside Dhaka City</span>
                  </div>
                  <span className="font-bold text-primary">৳{outsideDhakaFee}</span>
                </label>
              </div>
            </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold">Select Payment Method *</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {visiblePaymentOptions.map(({ method, label }) => {
                const enabled = Boolean(paymentMethods?.[method]?.enabled);
                return (
                  <label key={method} className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm ${enabled ? "cursor-pointer" : "cursor-not-allowed opacity-60"} ${formData.payment_method === method ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>
                    <input type="radio" name="payment_method" value={method}
                      checked={formData.payment_method === method} disabled={!enabled} onChange={handleChange} />
                    <span>
                      {label}
                      {paymentMethods && !enabled && (
                        <span className="mt-1 block text-xs text-muted-foreground">Disabled by the payment server</span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
            {paymentMethodsError && <p role="alert" className="text-sm text-destructive">Unable to load available payment methods.</p>}
            {isSslCommerz && (
              <div className="space-y-2">
                {emailField}
                <p className="text-sm text-muted-foreground">
                  Continue to SSLCommerz to enter your payment details and complete the payment.
                </p>
              </div>
            )}
            {formData.payment_method === "manual" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold">
                  Payment provider *
                  <select name="payment_provider" required value={formData.payment_provider} onChange={handleChange} className={inputClass}>
                    <option value="">Choose a provider</option>
                    {Object.entries(paymentMethods?.manual.providers ?? {}).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold">
                  Transaction ID *
                  <input name="transaction_id" required value={formData.transaction_id} onChange={handleChange} className={inputClass} />
                </label>
              </div>
            )}
          </fieldset>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Additional Note (optional)</label>
            <textarea
              name="customer_note"
              maxLength={2000}
              rows={2}
              placeholder="Please handle carefully."
              value={formData.customer_note}
              onChange={handleChange}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          {isAuthenticated && accountCheckout && (
            <label className="mb-4 block rounded-xl border border-border bg-card p-4 text-xs font-semibold">
              Coupon code
              <input name="coupon_code" maxLength={64} value={formData.coupon_code}
                onChange={handleChange} className={inputClass} />
              <span className="mt-2 block font-normal text-muted-foreground">Your coupon is validated when you place the order.</span>
            </label>
          )}
          {cartValidationError && (
            <p role="alert" className="mb-4 text-sm text-destructive">{cartValidationError}</p>
          )}
          <OrderSummary
            subtotal={subtotal}
            totalItemsCount={totalQuantity}
            shippingFee={formData.delivery_area === "inside_dhaka" ? insideDhakaFee : outsideDhakaFee}
            isEstimate
            onActionClick={handlePlaceOrder}
            actionButtonText={isCreatingOrder ? "PLACING ORDER..." : isSslCommerz ? "CONTINUE TO SSLCOMMERZ" : "PLACE ORDER"}
            isActionDisabled={isCreatingOrder || !!cartValidationError || !paymentMethods}
          />
        </div>
      </div>
    </form>
  );
};

export default Checkout;
