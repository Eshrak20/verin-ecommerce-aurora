import { ArrowUpRight, MapPin, Store } from "lucide-react";

const StorePromo = () => {
  return (
    <section data-reveal="left" className="relative mt-12 mb-5 overflow-hidden rounded-2xl bg-button-primary px-5 py-7 text-primary-foreground shadow-[0_18px_36px_-24px_rgba(43,36,32,0.8)] sm:mt-14 sm:mb-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(247,242,231,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(247,242,231,0.16)_1px,transparent_1px)] bg-size-[28px_28px] opacity-20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-primary/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-8 -top-12 size-48 rounded-full border border-primary/20"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between md:gap-8 lg:gap-12">
        <div className="flex items-start gap-4 sm:gap-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-primary/60 bg-primary text-primary-foreground shadow-lg shadow-primary/20 sm:size-14">
            <MapPin className="size-6 sm:size-7" strokeWidth={2} />
          </span>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Visit us in person
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
              20+ Physical Stores
            </h2>
            <p className="mt-2 max-w-xl text-sm text-primary-foreground/70 sm:text-base">
              Visit Our Store &amp; Get Your Desired IT Product!
            </p>
          </div>
        </div>

        <a
          href="/stores"
          className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-button-primary sm:min-w-52 sm:px-7 md:min-w-0 md:shrink-0 md:px-5">
          <Store
            className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110"
            strokeWidth={1.9}
          />
          <span>Find Our Store</span>
          <ArrowUpRight
            className="size-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2}
          />
        </a>
      </div>
    </section>
  );
};

export default StorePromo;
