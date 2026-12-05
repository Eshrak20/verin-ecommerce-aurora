import OrderSummary from "@/components/common/OrderSummary";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useGetMyProfileQuery, useUpdateProfileMutation } from "@/redux/api";
import { useGetCartQuery } from "@/redux/api/cart.api";
import { useCreateOrderMutation } from "@/redux/api/order.api";
import { Truck } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

export const Checkout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedItemIds: number[] = location.state?.selectedItemIds ?? [];

  const { data: cartResponse, isLoading: isLoadingCart } = useGetCartQuery();
  const { data: profileResponse, isLoading: isLoadingProfile } = useGetMyProfileQuery();
  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [updateProfile] = useUpdateProfileMutation();

  const cartData = cartResponse?.data;
  const cartItems = cartData?.items ?? [];
  const userData = profileResponse?.data?.user;
  const userProfile = userData?.profile;

  const selectedItems = cartItems.filter((item) => selectedItemIds.includes(item.id));
  const subtotal = selectedItems.reduce((acc, item) => acc + item.subtotal, 0);
  const totalQuantity = selectedItems.reduce((acc, item) => acc + item.quantity, 0);

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    address: "",
    city: "Dhaka",
    district: "Dhaka",
    delivery_area: "inside_dhaka",
    payment_method: "cod",
    customer_note: "",
  });

  const [isAutofilled, setIsAutofilled] = useState(false);

  if (userData && !isAutofilled) {
    setFormData({
      customer_name: userData.name || "",
      customer_email: userData.email || "",
      customer_phone: userProfile?.phone || "",
      address:
        userProfile?.address_line_1 ||
        userProfile?.address_line_2 ||
        "",
      city: userProfile?.city || "Dhaka",
      district: userProfile?.state || "Dhaka",
      delivery_area: "inside_dhaka",
      payment_method: "cod",
      customer_note: "",
    });
    setIsAutofilled(true);
  }

  // Dynamically calculate total shipping fee for selected items
  const selectedShippingFee = useMemo(() => {
    const isInside = formData.delivery_area === "inside_dhaka";
    return selectedItems.reduce((acc, item) => {
      const charge = isInside
        ? (item.delivery_charge?.inside_dhaka ?? cartData?.delivery_charge?.inside_dhaka ?? 150)
        : (item.delivery_charge?.outside_dhaka ?? cartData?.delivery_charge?.outside_dhaka ?? 200);
      return acc + charge;
    }, 0);
  }, [selectedItems, formData.delivery_area, cartData]);

  // Check if shipping fee is free (0 BDT)
  const isFreeDelivery = selectedShippingFee === 0;

  const insideDhakaFee = cartData?.delivery_charge?.inside_dhaka ?? 150;
  const outsideDhakaFee = cartData?.delivery_charge?.outside_dhaka ?? 200;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async () => {
    if (!formData.customer_name || !formData.customer_phone || !formData.address) {
      toast.error("Please fill in all required fields (Name, Phone, Address).");
      return;
    }

    if (selectedItemIds.length === 0) {
      toast.error("No items selected for checkout.");
      navigate("/dashboard/my-cart");
      return;
    }

    try {
      const isPhoneMissing = !userProfile?.phone && formData.customer_phone;
      const isAddressMissing = !userProfile?.address_line_1 && formData.address;

      if (isPhoneMissing || isAddressMissing) {
        const profileFormData = new FormData();
        profileFormData.append("name", formData.customer_name);
        if (formData.customer_phone) profileFormData.append("phone", formData.customer_phone);
        if (formData.address) profileFormData.append("address_line_1", formData.address);
        if (formData.city) profileFormData.append("city", formData.city);
        if (formData.district) profileFormData.append("state", formData.district);

        await updateProfile(profileFormData).unwrap();
      }

      const orderPayload = {
        customer_name: formData.customer_name,
        customer_email: formData.customer_email || undefined,
        customer_phone: formData.customer_phone,
        shipping_address: {
          address: formData.address,
          city: formData.city,
          district: formData.district,
        },
        delivery_area: formData.delivery_area as "inside_dhaka" | "outside_dhaka",
        payment_method: formData.payment_method,
        customer_note: formData.customer_note || undefined,
        cart_item_ids: selectedItemIds,
      };

      const response = await createOrder(orderPayload).unwrap();

      // যদি sslcommerz হয় এবং payment_redirect_url থাকে, তবে পেমেন্ট গেটওয়েতে রিডাইরেক্ট করবে
      if (response.data?.payment_redirect_url) {
        if (response.data?.order_number) {
          sessionStorage.setItem("pending_payment_order_number", response.data.order_number);
        }
        toast.info("Redirecting to SSLCommerz payment gateway...");
        window.location.assign(response.data.payment_redirect_url);
        return;
      }

      toast.success(response.message || "Order placed successfully!");
      navigate(`/dashboard/my-orders/${response.data.order_number}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isLoadingCart || isLoadingProfile) {
    return <BrandLoadingScreen />;
  }

  if (selectedItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-foreground">No items selected for checkout</h2>
        <p className="mt-2 text-sm text-muted-foreground">Please select items from your cart before checking out.</p>
        <button
          type="button"
          onClick={() => navigate("/dashboard/my-cart")}
          className="mt-6 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground cursor-pointer"
        >
          Return to Cart
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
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
                required
                placeholder="Enter your full name"
                value={formData.customer_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Email Address</label>
              <input
                type="email"
                name="customer_email"
                placeholder="Enter your email"
                value={formData.customer_email}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Mobile Number *</label>
              <input
                type="text"
                name="customer_phone"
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

          {/* Delivery Area Section */}
          {isFreeDelivery ? (
            <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50/50 p-4 text-green-800 dark:border-green-900/30 dark:bg-green-950/20 dark:text-green-400">
              <Truck className="size-5 shrink-0 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-sm font-bold">Free Delivery Included</p>
                <p className="text-xs text-muted-foreground">
                  You are eligible for free delivery on this order. No delivery charges will apply.
                </p>
              </div>
            </div>
          ) : (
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
                      onChange={(e) => setFormData((p) => ({ ...p, delivery_area: e.target.value }))}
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
                      onChange={(e) => setFormData((p) => ({ ...p, delivery_area: e.target.value }))}
                    />
                    <span>Outside Dhaka City</span>
                  </div>
                  <span className="font-bold text-primary">৳{outsideDhakaFee}</span>
                </label>
              </div>
            </div>
          )}

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-2">Select Payment Method *</label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm ${formData.payment_method === "cod" ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={formData.payment_method === "cod"}
                  onChange={(e) => setFormData((p) => ({ ...p, payment_method: e.target.value }))}
                />
                <span>Cash On Delivery (COD)</span>
              </label>

              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm ${formData.payment_method === "sslcommerz" ? "border-primary bg-primary/5 font-semibold" : "border-border"}`}>
                <input
                  type="radio"
                  name="payment_method"
                  value="sslcommerz"
                  checked={formData.payment_method === "sslcommerz"}
                  onChange={(e) => setFormData((p) => ({ ...p, payment_method: e.target.value }))}
                />
                <span>Online Payment (SSLCommerz)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Additional Note (optional)</label>
            <textarea
              name="customer_note"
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
          <OrderSummary
            subtotal={subtotal}
            totalItemsCount={totalQuantity}
            shippingFee={selectedShippingFee}
            onActionClick={handlePlaceOrder}
            actionButtonText={isCreatingOrder ? "PLACING ORDER..." : "PLACE ORDER"}
            isActionDisabled={isCreatingOrder}
          />
        </div>
      </div>
    </div>
  );
};

export default Checkout;