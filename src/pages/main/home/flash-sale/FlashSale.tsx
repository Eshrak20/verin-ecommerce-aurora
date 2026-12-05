import ProductCard from "@/components/common/ProductCard";
import type { FlashSaleData } from "@/types";
import { BadgePercent } from "lucide-react";
import { useEffect, useState } from "react";
import FlashSaleCountdown from "./FlashSaleCountdown";

interface FlashSaleProps {
  flashSale: FlashSaleData;
}

const FlashSale = ({ flashSale }: FlashSaleProps) => {
  const { flash_sale: sale, products } = flashSale;

  const flashSaleProducts = products.filter(
    (product) => product.is_flash_sale,
  );

  const endTime = flashSaleProducts.find(
    (product) => product.flash_sale_ends_at,
  )?.flash_sale_ends_at;

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  if (flashSaleProducts.length === 0) return null;

  const descriptionImage = sale.description.match(
    /<img[^>]+src=["']([^"']+)["']/i,
  )?.[1];

  const descriptionText = sale.description
    .replace(/<img[^>]*>/gi, "")
    .replace(/<[^>]*>/g, "")
    .trim();

  return (
    <section data-reveal="up" className="relative mt-8 overflow-hidden rounded-3xl border border-primary bg-primary px-4 py-6 text-primary-foreground shadow-lg shadow-primary/20 sm:mt-12 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-primary-foreground/5 via-transparent to-primary-foreground/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary-foreground/5 via-transparent to-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-primary-foreground/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/3 size-80 rounded-full bg-button-primary/20 blur-3xl"
      />

      <div className="relative z-10">
        <div className="mb-6 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 text-primary-foreground">
            <p data-reveal="left" className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary-foreground/75 sm:text-xs">
              <BadgePercent
                aria-hidden="true"
                className="size-4 shrink-0 text-primary-foreground sm:size-[1.125rem]"
                strokeWidth={1.8}
              />
              Limited time deals
            </p>
            <h2 data-reveal="left" data-reveal-delay="60" className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              {sale.name}
            </h2>
            {descriptionText && (
              <p data-reveal="left" data-reveal-delay="120" className="mt-2 max-w-2xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                {descriptionText}
              </p>
            )}
          </div>

          {endTime && (
            <FlashSaleCountdown endTime={endTime} now={now} />
          )}
        </div>

        {descriptionImage && (
          <div className="group/banner relative mb-6 overflow-hidden rounded-2xl border border-primary-foreground/45 bg-primary-foreground/15 p-1.5 shadow-xl shadow-button-primary/20 backdrop-blur-sm sm:mb-8 sm:rounded-3xl sm:p-2">
            <img
              src={descriptionImage}
              alt={`${sale.name} promotional banner`}
              className="aspect-[5/1] min-h-20 w-full rounded-xl object-cover object-center ring-1 ring-foreground/10 sm:min-h-28 sm:rounded-[1.35rem] lg:aspect-[6/1]"
              loading="lazy"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-[0.7rem] border border-primary-foreground/20 sm:inset-2 sm:rounded-[1.1rem]"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {flashSaleProducts.map((product, index) => (
            <div key={product.id} data-reveal="adaptive" data-reveal-delay={String(index * 50)} className="min-w-0">
              <ProductCard product={product} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FlashSale;