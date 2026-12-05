import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import type { ProductDeliveryCharge, ProductDetailAttribute, ProductDetailVariant } from "@/types";
import { Check, Package } from "lucide-react";

const formatDate = (date: string | null | undefined) => {
    if (!date) return null;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
};

const DetailItem = ({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) => (
    <div className="flex items-start justify-between gap-3 border-b border-border/50 py-2 last:border-b-0">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="max-w-[60%] wrap-break-word text-right text-sm font-medium">
            {value === null || value === undefined || value === ""
                ? "Not specified"
                : value}
        </span>
    </div>
);

interface ProductDetailsVariantDetProps {
    productDeliveryCharge?: ProductDeliveryCharge; // 👈 টাইপ আপডেট করা হলো
    variant?: ProductDetailVariant;
}

const ProductDetailsVariantDet = ({
    productDeliveryCharge,
    variant,
}: ProductDetailsVariantDetProps) => {

    const insideCharge = productDeliveryCharge?.inside_dhaka_charge ?? 0;
    const outsideCharge = productDeliveryCharge?.outside_dhaka_charge ?? 0;
    const isFreeDelivery = insideCharge === 0 && outsideCharge === 0;

    return (
        <div>
            {/* Variant attributes and quantity rules */}
            {variant && (
                <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                                <Package className="size-4" aria-hidden="true" />
                            </span>
                            <h2 className="border-l-2 border-primary pl-2 text-sm font-semibold text-foreground">
                                Selected Variant Details
                            </h2>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            <Check className="size-3" aria-hidden="true" />
                            Selected
                        </span>
                    </div>

                    <div className="space-y-3">
                        <dl className="divide-y divide-border/50 rounded-xl border border-white/40 bg-background/15 shadow-sm backdrop-blur-xl">
                            {variant.attributes.map((attribute: ProductDetailAttribute) => (
                                <div
                                    key={`${attribute.name}-${attribute.value}`}
                                    className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 sm:px-4"
                                >
                                    <dt className="truncate text-sm font-medium capitalize text-muted-foreground">
                                        {attribute.name}
                                    </dt>
                                    <dd className="wrap-break-word text-right text-sm font-semibold text-foreground sm:text-base">
                                        {attribute.value}
                                    </dd>
                                </div>
                            ))}
                            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 sm:px-4">
                                <dt className="text-sm font-medium text-muted-foreground">Unit</dt>
                                <dd className="wrap-break-word text-right text-sm font-semibold text-foreground sm:text-base">
                                    {variant.unit || "Not specified"}
                                </dd>
                            </div>
                        </dl>

                        <div className="border-t border-border/60 pt-3">
                            <h3 className="mb-2 border-l-2 border-primary pl-2 text-xs font-bold uppercase tracking-wide text-foreground">
                                Quantity rules
                            </h3>
                            <dl className="divide-y divide-border/50 rounded-xl border border-white/40 bg-background/15 shadow-sm backdrop-blur-xl">
                                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 sm:px-4">
                                    <dt className="text-sm font-medium text-muted-foreground">Minimum quantity</dt>
                                    <dd className="text-right text-sm font-semibold tabular-nums text-foreground sm:text-base">
                                        {variant.minimum_sale_quantity}
                                    </dd>
                                </div>
                                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 sm:px-4">
                                    <dt className="text-sm font-medium text-muted-foreground">Quantity increment</dt>
                                    <dd className="text-right text-sm font-semibold tabular-nums text-foreground sm:text-base">
                                        {variant.sale_quantity_increment}
                                    </dd>
                                </div>
                                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 sm:px-4">
                                    <dt className="text-sm font-medium text-muted-foreground">Decimal quantity</dt>
                                    <dd className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                        variant.allow_decimal
                                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                            : "bg-muted text-muted-foreground"
                                    }`}>
                                        {variant.allow_decimal ? "Allowed" : "Whole numbers"}
                                    </dd>
                                </div>
                                {variant.allow_decimal && (
                                    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 sm:px-4">
                                        <dt className="text-sm font-medium text-muted-foreground">Decimal places</dt>
                                        <dd className="text-right text-sm font-semibold tabular-nums text-foreground sm:text-base">
                                            {variant.decimal_places}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    </div>
                </section>
            )}

            {/* Flash sale details */}
            {variant?.is_flash_sale && (
                <Card className="gap-3 rounded-lg border-primary/25 bg-primary/5 p-4 shadow-none mt-6">
                    <div>
                        <p className="border-l-2 border-primary pl-2 text-sm font-semibold text-primary">
                            {variant.flash_sale_name || "Flash Sale"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Special sale pricing is active for this variant.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4">
                        <DetailItem
                            label="Starts"
                            value={formatDate(variant.flash_sale_starts_at)}
                        />
                        <DetailItem
                            label="Ends"
                            value={formatDate(variant.flash_sale_ends_at)}
                        />
                        <DetailItem
                            label="Quantity Limit"
                            value={variant.flash_sale_quantity_limit}
                        />
                        <DetailItem
                            label="Sold Quantity"
                            value={variant.flash_sale_sold_quantity}
                        />
                        <DetailItem
                            label="Remaining"
                            value={variant.flash_sale_remaining_quantity}
                        />
                    </div>
                </Card>
            )}

            {/* Delivery Information Section */}
            {productDeliveryCharge && (
                <section className="space-y-3 mt-6">
                    <h2 className="border-l-2 border-primary pl-2 text-sm font-semibold">Delivery Information</h2>

                    <div className="rounded-xl border border-white/40 bg-background/15 p-4 shadow-sm backdrop-blur-xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-bold uppercase tracking-wide text-foreground">
                                    Delivery Charge
                                </span>
                            </div>

                            {isFreeDelivery && (
                                <span className="rounded-full bg-green-100 px-3.5 py-1 text-sm font-extrabold text-green-700 border border-green-200">
                                    Free Delivery
                                </span>
                            )}
                        </div>

                        {!isFreeDelivery && (
                            <div className="mt-3 grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-white/40 bg-background/15 p-3 shadow-xs backdrop-blur-xl">
                                    <span className="text-muted-foreground block text-xs font-medium">
                                        Inside Dhaka
                                    </span>
                                    <span className="text-lg sm:text-xl font-extrabold text-foreground">
                                        ৳{formatPrice(insideCharge)}
                                    </span>
                                </div>
                                <div className="rounded-xl border border-white/40 bg-background/15 p-3 shadow-xs backdrop-blur-xl">
                                    <span className="text-muted-foreground block text-xs font-medium">
                                        Outside Dhaka
                                    </span>
                                    <span className="text-lg sm:text-xl font-extrabold text-foreground">
                                        ৳{formatPrice(outsideCharge)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}
        </div>
    );
};

export default ProductDetailsVariantDet;