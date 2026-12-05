import { Skeleton } from "@/components/ui/skeleton";

const HomeBannerSkeleton = () => {
  return (
    <section className="mt-7 grid grid-cols-1 gap-4 md:h-95 md:grid-cols-12 lg:h-130">
      {/* Main Banner Skeleton */}
      <div className="relative flex h-80 overflow-hidden rounded-xl md:col-span-9 md:h-full">
        <Skeleton className="absolute inset-0 size-full rounded-xl animate-pulse" />

        {/* Content Skeleton */}
        <div className="relative z-10 flex max-w-xl flex-1 flex-col justify-center px-6 sm:px-10 lg:px-14">
          <Skeleton className="h-4 w-32 animate-pulse sm:h-5 sm:w-40" />

          <Skeleton className="mt-3 h-10 w-3/4 animate-pulse sm:h-12 lg:h-14 lg:w-120" />

          <Skeleton className="mt-2 h-10 w-2/3 animate-pulse sm:h-12 lg:h-14 lg:w-100" />
        </div>

        {/* Previous Button */}
        <Skeleton className="absolute left-3 top-1/2 z-10 size-10 -translate-y-1/2 animate-pulse rounded-full sm:left-5" />

        {/* Next Button */}
        <Skeleton className="absolute right-3 top-1/2 z-10 size-10 -translate-y-1/2 animate-pulse rounded-full sm:right-5" />

        {/* Slider Indicators */}
        <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full px-3 py-2">
          <Skeleton className="h-2 w-7 animate-pulse rounded-full" />
          <Skeleton className="size-2 animate-pulse rounded-full" />
          <Skeleton className="size-2 animate-pulse rounded-full" />
          <Skeleton className="ml-1 h-3 w-8 animate-pulse rounded-full" />
        </div>
      </div>

      {/* Right Side Banners Skeleton */}
      <div className="flex flex-col gap-4 md:col-span-3 md:h-full">
        <Skeleton className="min-h-45 flex-1 animate-pulse rounded-xl" />
        <Skeleton className="min-h-45 flex-1 animate-pulse rounded-xl" />
      </div>
    </section>
  );
};

export default HomeBannerSkeleton;