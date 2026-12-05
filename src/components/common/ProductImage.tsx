import { ImageOff } from "lucide-react";
import { useState } from "react";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  compact?: boolean;
  className?: string;
}

const ProductImage = ({
  src,
  alt,
  compact = false,
  className = "size-full object-contain",
}: ProductImageProps) => {
  const imageSrc = src?.trim();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!imageSrc || failedSrc === imageSrc) {
    return (
      <div
        role="img"
        aria-label={`Image unavailable for ${alt}`}
        className={`flex size-full flex-col items-center justify-center bg-gradient-to-br from-muted/40 to-muted/15 px-3 text-center ${
          compact ? "gap-1.5" : "gap-2"
        }`}
      >
        <span
          className={`grid place-items-center rounded-full border border-border/70 bg-background text-muted-foreground shadow-sm ${
            compact ? "size-9" : "size-12"
          }`}
        >
          <ImageOff
            aria-hidden="true"
            className={compact ? "size-4" : "size-5"}
          />
        </span>
        <span
          className={`font-medium text-muted-foreground ${
            compact ? "text-[9px]" : "text-xs"
          }`}
        >
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailedSrc(imageSrc)}
    />
  );
};

export default ProductImage;
