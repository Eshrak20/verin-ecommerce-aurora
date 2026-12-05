import { useSettings } from "@/hooks/useSettings";
import BrandImage from "./BrandImage";

interface BrandLoadingScreenProps {
  variant?: "overlay" | "inline";
}

const BrandLoadingScreen = ({
  variant = "inline",
}: BrandLoadingScreenProps) => {
  const { companyName, logoUrl } = useSettings();
  const isOverlay = variant === "overlay";
  const brandName = companyName || "your store";

  return (
    <div
      className={
        isOverlay
          ? "fixed inset-0 z-[100] grid min-h-dvh place-items-center bg-background"
          : "grid min-h-[calc(100dvh-6rem)] w-full place-items-center bg-background"
      }
      role="status"
      aria-live="polite"
      aria-label={`Loading ${brandName}`}
    >
      <div className="flex flex-col items-center">
        <div className="relative grid size-24 place-items-center sm:size-28">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[3px] border-muted border-t-primary animate-[spin_1.2s_linear_infinite] motion-reduce:animate-none sm:border-4"
          />
          <span
            aria-hidden="true"
            className="absolute inset-2 rounded-full border-2 border-primary/10"
          />
          <BrandImage
            src={logoUrl}
            alt=""
            className="size-12 rounded-xl object-contain animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none sm:size-14"
          />
        </div>

        <div className="mt-6 flex items-baseline gap-2 font-serif text-lg text-primary sm:text-xl">
          <span>Loading {brandName}</span>
          <span className="inline-flex gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 rounded-full bg-primary animate-[pulse_1s_ease-in-out_infinite] motion-reduce:animate-none"
                style={{ animationDelay: `${dot * 180}ms` }}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BrandLoadingScreen;
