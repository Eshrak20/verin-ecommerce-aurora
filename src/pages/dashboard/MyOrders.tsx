import CommonPagination from "@/components/common/CommonPagination";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { formatPrice } from "@/lib/utils";
import { useGetOrdersQuery } from "@/redux/api/order.api";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setPage } from "@/redux/slices/pagination.slice";
import type { OrderListItem } from "@/types/order.types";
import { CreditCard, Eye, PackageOpen, PhoneCall, ShoppingBag } from "lucide-react";
import React from "react";
import { Link, useNavigate } from "react-router";

export const MyOrders: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentPage = useAppSelector((state) => state.pagination.pages["orders"] ?? 1);

  const { data, isLoading, isError } = useGetOrdersQuery({ page: currentPage });
  // const [cancelOrder] = useCancelOrderMutation();

  const orders = data?.data?.orders ?? [];
  const pagination = data?.data?.pagination;

  const handlePageChange = (newPage: number) => {
    dispatch(setPage({ key: "orders", page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePayNow = (
    e: React.MouseEvent,
    redirectUrl: string,
    orderNumber: string
  ) => {
    e.stopPropagation();
    if (redirectUrl) {
      if (orderNumber) {
        sessionStorage.setItem("pending_payment_order_number", orderNumber);
      }
      window.location.assign(redirectUrl);
    }
  };

  // const handleCancelOrder = (e: React.MouseEvent, order: OrderListItem) => {
  //   e.stopPropagation(); 
  //   Swal.fire({
  //     title: `Cancel Order #${order.order_number}?`,
  //     input: "text",
  //     inputLabel: "Please provide a reason for cancellation:",
  //     inputPlaceholder: "e.g., Changed my mind, found a better price...",
  //     showCancelButton: true,
  //     confirmButtonText: "Yes, Cancel Order",
  //     cancelButtonText: "Keep Order",
  //     buttonsStyling: false,
  //     customClass: {
  //       popup: "rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl",
  //       title: "text-lg font-bold text-foreground",
  //       input: "mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary",
  //       validationMessage: "text-xs text-destructive mt-1",
  //       actions: "flex items-center justify-center gap-3 mt-6 w-full",
  //       confirmButton:
  //         "rounded-lg bg-destructive px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-destructive/90",
  //       cancelButton:
  //         "rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
  //     },
  //     inputValidator: (value) => {
  //       if (!value || !value.trim()) {
  //         return "You need to write a cancellation reason!";
  //       }
  //     },
  //   }).then(async (result) => {
  //     if (result.isConfirmed && result.value) {
  //       try {
  //         const res = await cancelOrder({
  //           orderId: order.id,
  //           reason: result.value.trim(),
  //         }).unwrap();
  //         toast.success(res.message || "Order cancelled successfully.");
  //       } catch (error) {
  //         toast.error(getApiErrorMessage(error));
  //       }
  //     }
  //   });
  // };

  if (isLoading) {
    return <BrandLoadingScreen />;
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/25 bg-destructive/5 p-8 text-center text-sm text-destructive">
        Unable to load your orders. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          My Orders {pagination && `(${pagination.total})`}
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-8 text-center">
          <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="size-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No orders found</h3>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            You haven't placed any orders yet. Start shopping now!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order: OrderListItem & { payment_redirect_url?: string | null }) => (
            <div
              key={order.id}
              onClick={() => navigate(`/dashboard/my-orders/${order.order_number}`)}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border/75 bg-card p-4 transition-all hover:border-primary/60 hover:shadow-sm cursor-pointer group"
            >
              {/* Order Basic Info */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="size-4 text-primary" />
                  <span className="font-bold text-foreground group-hover:text-primary transition-colors text-sm sm:text-base">
                    {order.order_number}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Date: {new Date(order.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })} | Items: <strong className="text-foreground">{order.items_count}</strong> ({order.total_quantity} qty)
                </p>
              </div>

              {/* Status & Total Amount */}
              <div className="flex items-center gap-4 justify-between sm:justify-end">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${order.status === "pending"
                    ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                    : order.status === "completed"
                      ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                      : order.status === "cancelled"
                        ? "bg-destructive/10 text-destructive border border-destructive/20"
                        : "bg-muted text-muted-foreground"
                    }`}
                >
                  {order.status}
                </span>

                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-sm font-bold text-primary">৳{formatPrice(order.total_amount)}</p>
                </div>

                {/* Actions: Pay Now & View Details */}
                <div className="flex items-center gap-1.5 border-l border-border/60 pl-3">
                  {order.payment_redirect_url && (
                    <button
                      type="button"
                      onClick={(e) =>
                        handlePayNow(
                          e,
                          order.payment_redirect_url!,
                          order.order_number
                        )
                      }
                      aria-label="Pay Now"
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-primary/40 px-3 text-xs font-semibold transition-colors bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                      title="Pay Now"
                    >
                      <CreditCard className="size-3.5" />
                      <span>Pay Now</span>
                    </button>
                  )}

                  {/* View Details Button */}
                  <Link
                    to={`/dashboard/my-orders/${order.order_number}`}
                    aria-label="View Order Details"
                    className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
                    title="View Details"
                  >
                    <Eye className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Contact Note for Order Cancellation */}
      {orders.length > 0 && (
        <div className="flex justify-end pt-2">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-lg border border-border/50">
            <PhoneCall className="size-3.5 text-primary" />
            <span>To cancel an order, please contact our support team.</span>
          </p>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && (
        <CommonPagination
          pagination={{
            current_page: pagination.current_page,
            last_page: pagination.last_page,
          }}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default MyOrders;