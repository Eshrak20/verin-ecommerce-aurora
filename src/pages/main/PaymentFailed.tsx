import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/redux/hooks";
import { AlertTriangle, ArrowLeft, CheckCircle, Clock } from "lucide-react";
import React from "react";
import { Link, useLocation, useSearchParams } from "react-router";

const REASON_MESSAGES: Record<string, string> = {
    payment_failed:
        "Your payment could not be completed. No charges were finalized, or your transaction was declined by the payment gateway.",
    cancelled:
        "The payment process was cancelled before completion.",
    invalid_session:
        "The payment session expired or was invalid.",
};

export const PaymentFailed: React.FC = () => {
    const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
    const { pathname } = useLocation();
    const success = pathname === "/payment/success";
    const processing = pathname === "/payment/processing";
    const cancelled = pathname === "/payment/cancelled";
    const Icon = success ? CheckCircle : processing ? Clock : AlertTriangle;
    const title = success ? "Payment successful" : processing ? "Payment processing" :
        cancelled ? "Payment cancelled" : "Payment failed";
    const [searchParams] = useSearchParams();

    const reason = searchParams.get("reason") || (cancelled ? "cancelled" : "payment_failed");
    const orderNumber =
        searchParams.get("order_number") ||
        sessionStorage.getItem("pending_payment_order_number");

    const description = success ? "The payment gateway confirmed your payment."
        : processing ? "Your payment is awaiting verification. Keep your order reference."
        : REASON_MESSAGES[reason] || "Your payment could not be completed.";
    const ordersPath = orderNumber
        ? `/dashboard/my-orders/${encodeURIComponent(orderNumber)}` : "/dashboard/my-orders";

    return (
        <main className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-12">
            <section className="w-full max-w-lg rounded-2xl border border-border/80 bg-card p-6 text-center shadow-sm sm:p-8">
                <div className={`mx-auto mb-5 flex size-16 items-center justify-center rounded-full border ${success || processing ? "border-primary/25 bg-primary/10 text-primary" : "border-destructive/25 bg-destructive/10 text-destructive"}`}>
                    <Icon className="size-8" aria-hidden="true" />
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {title}
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {description}
                </p>

                {orderNumber && (
                    <div className="mt-5 rounded-xl border border-border/70 bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
                        Order Reference:{" "}
                        <span className="font-semibold text-foreground">{orderNumber}</span>
                    </div>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button
                        type="button"
                        variant="outline"
                        render={<Link to="/" />}
                        className="h-11 flex-1 cursor-pointer gap-2 rounded-xl border-border/80 px-5 text-sm font-semibold sm:flex-initial"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        <span>Back to Home</span>
                    </Button>

                    {isAuthenticated && (
                        <Button
                            render={<Link to={ordersPath} />}
                            onClick={() => sessionStorage.removeItem("pending_payment_order_number")}
                            className="h-11 flex-1 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground sm:flex-initial"
                        >
                            View order
                        </Button>
                    )}
                </div>

                {!success && (
                    <p className="mt-6 text-xs text-muted-foreground">
                        If money was deducted from your account, use your order reference when contacting support.
                    </p>
                )}
            </section>
        </main>
    );
};

export default PaymentFailed;