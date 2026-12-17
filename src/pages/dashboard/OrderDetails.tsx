import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { formatPrice } from "@/lib/utils";
import { useGetOrderByIdQuery, useGetOrdersQuery } from "@/redux/api/order.api";
import { ArrowLeft, CreditCard, PackageCheck, Truck } from "lucide-react";
import React from "react";
import { Link, useParams } from "react-router";

export const OrderDetails: React.FC = () => {
    const { orderNumber } = useParams<{ orderNumber: string }>();

    const { data: listData, isLoading: isOrdersLoading } = useGetOrdersQuery({ page: 1 });
    const matchedOrder = listData?.data?.orders?.find((o) => o.order_number === orderNumber);
    // The detail endpoint accepts the numeric order id. Do not send an order
    // number such as 7XR87Y8 to /orders/{id}; resolve it from the customer
    // order list first. Numeric route values remain supported for old links.
    const orderId = matchedOrder?.id ?? (orderNumber && /^\d+$/.test(orderNumber) ? orderNumber : undefined);

    const { data, isLoading: isOrderLoading, isError } = useGetOrderByIdQuery(orderId ?? "", {
        skip: !orderId,
    });
    const isLoading = isOrdersLoading || isOrderLoading;

    // const [cancelOrder] = useCancelOrderMutation();

    const order = data?.data;

    const formatPaymentMethod = (method: string) => {
        if (!method) return "Not specified";
        if (method.toLowerCase() === "cod") return "Cash On Delivery";
        return method.toUpperCase();
    };

    const handlePayNow = (redirectUrl: string, currentOrderNumber?: string) => {
        if (redirectUrl) {
            const targetOrderNumber = currentOrderNumber || order?.order_number || orderNumber;
            if (targetOrderNumber) {
                sessionStorage.setItem("pending_payment_order_number", targetOrderNumber);
            }
            window.location.assign(redirectUrl);
        }
    };

    // const handleCancelOrder = () => {
    //     if (!order) return;

    //     Swal.fire({
    //         title: `Cancel Order #${order.order_number}?`,
    //         input: "text",
    //         inputLabel: "Please provide a reason for cancellation:",
    //         inputPlaceholder: "e.g., Changed my mind...",
    //         showCancelButton: true,
    //         confirmButtonText: "Yes, Cancel Order",
    //         cancelButtonText: "Keep Order",
    //         buttonsStyling: false,
    //         customClass: {
    //             popup: "rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl",
    //             title: "text-lg font-bold text-foreground",
    //             input: "mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary",
    //             actions: "flex items-center justify-center gap-3 mt-6 w-full",
    //             confirmButton:
    //                 "rounded-lg bg-destructive px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-destructive/90",
    //             cancelButton:
    //                 "rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
    //         },
    //         inputValidator: (value) => {
    //             if (!value || !value.trim()) {
    //                 return "You need to write a cancellation reason!";
    //             }
    //         },
    //     }).then(async (result) => {
    //         if (result.isConfirmed && result.value) {
    //             try {
    //                 const res = await cancelOrder({
    //                     orderId: order.id,
    //                     reason: result.value.trim(),
    //                 }).unwrap();
    //                 toast.success(res.message || "Order cancelled successfully.");
    //             } catch (error) {
    //                 toast.error(getApiErrorMessage(error));
    //             }
    //         }
    //     });
    // };

    if (isLoading) {
        return <BrandLoadingScreen />;
    }

    if (isError || !order) {
        return (
            <div className="space-y-4 text-center py-16">
                <h2 className="text-xl font-bold text-foreground">Order not found</h2>
                <p className="text-sm text-muted-foreground">The order you are looking for does not exist.</p>
                <Link
                    to="/dashboard/my-orders"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                    <ArrowLeft className="size-4" /> Back to Orders
                </Link>
            </div>
        );
    }

    const shippingCharge = order.pricing.shipping_charge ?? 0;
    const isFreeDelivery = shippingCharge === 0;

    return (
        <div className="space-y-6">
            {/* Top Header & Back Button */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                    to="/dashboard/my-orders"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="size-4" /> Back to My Orders
                </Link>

                {/* {order.status === "pending" && order.payment_method?.toLowerCase() === "cod" && (
                    <button
                        type="button"
                        onClick={handleCancelOrder}
                        className="flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 cursor-pointer"
                    >
                        <XCircle className="size-4" />
                        <span>Cancel Order</span>
                    </button>
                )} */}
            </div>

            {/* Main Order Card */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
                    <div>
                        <h1 className="text-xl font-bold text-foreground">{order.order_number}</h1>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Placed on {new Date(order.created_at).toLocaleString()}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {order.payment_redirect_url && (
                            <button
                                type="button"
                                onClick={() => handlePayNow(order.payment_redirect_url!, order.order_number)}
                                aria-label="Pay Now"
                                className="flex h-9 items-center gap-1.5 rounded-lg border border-primary/40 px-4 text-xs font-semibold text-primary-foreground transition-colors bg-primary hover:bg-primary/90 cursor-pointer"
                                title="Pay Now"
                            >
                                <CreditCard className="size-4" />
                                <span>Pay Now</span>
                            </button>
                        )}

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${order.status === "pending"
                                ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                : order.status === "confirmed"
                                    ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                                    : "bg-destructive/10 text-destructive border border-destructive/20"
                                }`}
                        >
                            Status: {order.status}
                        </span>
                    </div>
                </div>

                {/* Customer, Shipping & Payment Details Grid */}
                <div className="grid gap-6 sm:grid-cols-2 text-sm">
                    <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/20 p-4">
                        <h3 className="font-bold text-foreground flex items-center gap-2">
                            <PackageCheck className="size-4 text-primary" /> Customer Information
                        </h3>
                        <p className="text-muted-foreground">Name: <strong className="text-foreground">{order.customer.name}</strong></p>
                        <p className="text-muted-foreground">Email: <strong className="text-foreground">{order.customer.email}</strong></p>
                        <p className="text-muted-foreground">Phone: <strong className="text-foreground">{order.customer.phone}</strong></p>
                    </div>

                    <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/20 p-4">
                        <h3 className="font-bold text-foreground flex items-center gap-2">
                            <Truck className="size-4 text-primary" /> Shipping & Payment
                        </h3>
                        <p className="text-muted-foreground">Address: <strong className="text-foreground">{order.shipping_address.address}, {order.shipping_address.city}</strong></p>
                        <p className="text-muted-foreground">Payment Method: <strong className="text-foreground">{formatPaymentMethod(order.payment_method)}</strong></p>
                        <p className="text-muted-foreground">Payment Status: <span className="uppercase font-semibold text-foreground">{order.payment_status}</span></p>
                    </div>
                </div>

                {/* Ordered Items Table */}
                <div className="space-y-3">
                    <h3 className="font-bold text-foreground text-base">Order Items</h3>
                    <div className="divide-y divide-border/60 rounded-xl border border-border/60 overflow-hidden">
                        {order.items.map((item) => (
                            <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-background">
                                <div>
                                    <h4 className="font-semibold text-foreground text-sm">{item.product_name}</h4>
                                    <p className="text-xs text-muted-foreground">
                                        Variant: <span className="text-foreground">{item.variant_name}</span> | SKU: {item.sku}
                                    </p>
                                </div>
                                <div className="flex items-center gap-6 text-sm">
                                    <span className="text-muted-foreground">Qty: {item.quantity}</span>
                                    <span className="font-bold text-foreground">৳{formatPrice(item.line_total)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Pricing Summary */}
                <div className="flex justify-end pt-4 border-t border-border/60">
                    <div className="w-full sm:w-80 space-y-2 text-sm">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal</span>
                            <span className="font-semibold text-foreground">৳{formatPrice(order.pricing.subtotal)}</span>
                        </div>
                        {order.pricing.discount_amount > 0 && (
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span>Discount</span>
                                <span className="font-semibold text-foreground">−৳{formatPrice(order.pricing.discount_amount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-muted-foreground">
                            <span>Shipping Charge</span>
                            {isFreeDelivery ? (
                                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-extrabold text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400">
                                    Free Delivery
                                </span>
                            ) : (
                                <span className="font-semibold text-foreground">৳{formatPrice(shippingCharge)}</span>
                            )}
                        </div>
                        <div className="flex justify-between border-t border-border/60 pt-2 font-bold text-foreground text-base">
                            <span>Total Amount</span>
                            <span className="text-primary">৳{formatPrice(order.pricing.total_amount)}</span>
                        </div>
                    </div>
                </div>

                {/* Cancellation Message if any */}
                {order.cancellation?.reason && (
                    <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-xs text-destructive">
                        <strong>Cancellation Policy / Info:</strong> {order.cancellation.reason}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderDetails;
