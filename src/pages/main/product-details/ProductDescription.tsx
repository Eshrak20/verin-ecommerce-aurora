import { Card } from "@/components/ui/card";

interface ProductDescriptionProps {
  description: string;
}

const ProductDescription = ({
  description,
}: ProductDescriptionProps) => {
  if (!description) return null;

  return (
    <section className="scroll-mt-20" id="product-description">
      <Card className="gap-0 rounded-xl border-white/60 bg-card/75 p-4 shadow-sm backdrop-blur-xl sm:p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Product Description
        </h2>

        <div
          className="product-description min-w-0 text-sm leading-7 text-foreground"
          dangerouslySetInnerHTML={{ __html: description }}
        />
      </Card>
    </section>
  );
};

export default ProductDescription;