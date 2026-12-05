import { createReviewSchema } from "@/validations";
import { Star } from "lucide-react";
import { Controller, type Control } from "react-hook-form";
import type { z } from "zod";

type ReviewValues = z.infer<typeof createReviewSchema>;

interface ReviewRatingProps {
  control: Control<ReviewValues>;
  error?: string;
}

const labels: Record<number, string> = {
  1: "Terrible",
  2: "Poor",
  3: "Average",
  4: "Good",
  5: "Delightful",
};

export default function ReviewRating({
  control,
  error,
}: ReviewRatingProps) {
  return (
    <div className="rounded-lg border bg-muted/30 p-4">
      <p className="text-xs text-muted-foreground">
        Rate your overall experience with this product.
      </p>

      <Controller
        name="rating"
        control={control}
        render={({ field }) => (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1" role="group" aria-label="Product rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star${star === 1 ? "" : "s"}`}
                  aria-pressed={field.value === star}
                  onClick={() => field.onChange(star)}
                  className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={`size-5 ${
                      star <= field.value
                        ? "fill-primary text-primary"
                        : "text-muted-foreground/40"
                    }`}
                  />
                </button>
              ))}
            </div>

            <span className="text-xs font-medium text-primary">
              {labels[field.value] ?? ""}
            </span>
          </div>
        )}
      />

      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Consider quality, value for money, description accuracy, and delivery when choosing your rating.
      </p>

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
