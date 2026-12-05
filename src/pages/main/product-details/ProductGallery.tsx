import { Card } from "@/components/ui/card";
import { useState } from "react";

interface ProductGalleryProps {
  productName: string;
  images: string[];
}

const ProductGallery = ({
  productName,
  images,
}: ProductGalleryProps) => {
  const [activeImage, setActiveImage] = useState(0);

  const validImages = images.filter(Boolean);
  const currentImage = validImages[activeImage] ?? validImages[0];

  if (!currentImage) {
    return (
      <Card className="flex aspect-square items-center justify-center border-border bg-muted/30">
        <p className="text-sm text-muted-foreground">No image available</p>
      </Card>
    );
  }

  return (
    <div className="min-w-0">
      <Card className="flex aspect-square items-center justify-center overflow-hidden border-0 bg-card p-4 shadow-none sm:p-8">
        <img
          src={currentImage}
          alt={productName}
          className="max-h-full max-w-full object-contain"
        />
      </Card>

      {validImages.length > 1 && (
        <div className="mt-3 flex flex-wrap justify-center gap-2.5 sm:mt-4 sm:gap-3">
          {validImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeImage === index}
              className={`grid size-14 place-items-center rounded-md border bg-card p-1 transition-colors sm:size-16 ${
                activeImage === index
                  ? "border-primary ring-1 ring-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <img
                src={image}
                alt=""
                className="size-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
