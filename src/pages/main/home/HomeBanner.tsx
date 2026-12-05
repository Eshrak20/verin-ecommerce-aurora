import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getStorageUrl } from "@/lib/utils";
import type { IHomeBanner } from "@/types";
import Autoplay from "embla-carousel-autoplay";

interface HomeBannerProps {
  banners: IHomeBanner[];
}

const HomeBanner = ({ banners }: HomeBannerProps) => {
  const displayedBanners = [...banners]
    .filter((banner) => banner.is_active && banner.banner_image?.trim())
    .sort((first, second) => first.sort_order - second.sort_order);
  if (displayedBanners.length === 0) return null;

  const slideBanners = displayedBanners.filter((banner) => banner.is_slide);
  const staticBanners = displayedBanners.filter((banner) => !banner.is_slide);

  return (
    <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
      {slideBanners.length > 0 && (
        <div
          className={`relative h-80 overflow-hidden rounded-xl bg-muted md:h-95 lg:h-130 ${
            staticBanners.length > 0 ? "md:col-span-9" : "md:col-span-12"
          }`}
          role="region"
          aria-label="Featured banner carousel"
        >
          <Carousel
            className="absolute inset-0 h-full [&_[data-slot=carousel-content]]:h-full"
            opts={{ loop: slideBanners.length > 1 }}
            plugins={
              slideBanners.length > 1
                ? [Autoplay({ delay: 3500, stopOnInteraction: false })]
                : []
            }
          >
            <CarouselContent className="ml-0 h-full">
              {slideBanners.map((banner) => (
                <CarouselItem key={banner.id} className="relative h-full pl-0">
                  <img
                    src={getStorageUrl(banner.banner_image)}
                    alt={banner.banner_name}
                    draggable={false}
                    className="absolute inset-0 size-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 lg:p-14">
                    <h2 className="max-w-xl text-3xl font-semibold leading-tight text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.65)] sm:text-4xl lg:text-5xl">
                      {banner.banner_name}
                    </h2>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {slideBanners.length > 1 && (
              <>
                <CarouselPrevious
                  aria-label="Show previous banner"
                  className="left-3 z-20 size-10 border-0 bg-white/80 text-button-primary shadow-md backdrop-blur-md hover:bg-primary hover:text-primary-foreground sm:left-5"
                />
                <CarouselNext
                  aria-label="Show next banner"
                  className="right-3 z-20 size-10 border-0 bg-white/80 text-button-primary shadow-md backdrop-blur-md hover:bg-primary hover:text-primary-foreground sm:right-5"
                />
              </>
            )}
          </Carousel>
        </div>
      )}

      {staticBanners.length > 0 && (
        <div
          className={`gap-4 ${
            slideBanners.length > 0
              ? "flex flex-col md:col-span-3 md:h-95 lg:h-130"
              : `grid md:col-span-12 ${
                  staticBanners.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
                }`
          }`}
        >
          {staticBanners.map((banner) => (
            <div
              key={banner.id}
              className={`group relative min-h-45 overflow-hidden rounded-xl bg-muted ${
                slideBanners.length > 0 ? "flex-1" : ""
              }`}
            >
              <img
                src={getStorageUrl(banner.banner_image)}
                alt={banner.banner_name}
                draggable={false}
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 z-10 p-6">
                <h3 className="text-xl font-semibold text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.65)]">
                  {banner.banner_name}
                </h3>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default HomeBanner;
