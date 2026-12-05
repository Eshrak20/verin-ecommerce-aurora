import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

const REASON_MESSAGES: Record<string, string> = {
    payment_failed:
        "Your payment could not be completed. No charges were finalized, or your transaction was declined by the payment gateway.",
    cancelled:
        "You cancelled the payment process before completion. You can try paying again from your orders.",
    invalid_session:
        "The payment session expired or was invalid. Please retry your payment from your orders.",
};

export const PaymentFailed: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const reason = searchParams.get("reason") || "payment_failed";
    const orderNumber =
        searchParams.get("order_number") ||
        sessionStorage.getItem("pending_payment_order_number");

    const description =
        REASON_MESSAGES[reason] ||
        "Something went wrong while processing your payment. Please try again.";

    const handleTryAgain = () => {
        sessionStorage.removeItem("pending_payment_order_number");
        if (orderNumber) {
            navigate(`/dashboard/my-orders/${orderNumber}`);
            return;
        }
        navigate("/dashboard/my-orders");
    };

    return (
        <main className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-12">
            <section className="w-full max-w-lg rounded-2xl border border-border/80 bg-card p-6 text-center shadow-sm sm:p-8">
                <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full border border-destructive/25 bg-destructive/10 text-destructive">
                    <AlertTriangle className="size-8" aria-hidden="true" />
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Payment Failed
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

                    <Button
                        type="button"
                        onClick={handleTryAgain}
                        className="h-11 flex-1 cursor-pointer gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 sm:flex-initial"
                    >
                        <RotateCcw className="size-4" aria-hidden="true" />
                        <span>Try Again</span>
                    </Button>
                </div>

                <p className="mt-6 text-xs text-muted-foreground">
                    If money was deducted from your account, please check your order status
                    in <strong className="font-medium text-foreground">My Orders</strong>{" "}
                    or contact support.
                </p>
            </section>
        </main>
    );
};

export default PaymentFailed;