import { getStorageUrl } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { Store } from "lucide-react";
import { useState, type ComponentProps } from "react";

type BrandImageProps = Omit<
  ComponentProps<"img">,
  "onError" | "src"
> & {
  src?: string | null;
};

const BrandImage = ({ src, ...props }: BrandImageProps) => {
  const brandLogo = useAppSelector((state) => state.settings.brand?.logo);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const candidates = [src, brandLogo]
    .map(getStorageUrl)
    .filter((source, index, sources): source is string =>
      Boolean(source) && sources.indexOf(source) === index,
    );
  const imageSource = candidates.find(
    (candidate) => candidate !== failedSource,
  );

  if (!imageSource) {
    return (
      <span
        role={props.alt ? "img" : undefined}
        aria-label={props.alt || undefined}
        aria-hidden={!props.alt}
        className={`grid place-items-center bg-muted/40 text-muted-foreground ${props.className ?? ""}`}
      >
        <Store className="h-1/2 w-1/2" aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      {...props}
      src={imageSource}
      onError={() => setFailedSource(imageSource)}
    />
  );
};

export default BrandImage;
