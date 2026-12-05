import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { createReviewSchema } from "@/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Image as ImageIcon } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import ReviewGuidelines from "../main/reviews/ReviewGuidelines";
import ReviewImageUpload from "../main/reviews/ReviewImageUpload";
import ReviewRating from "../main/reviews/ReviewRating";

type CreateReviewFormValues = z.infer<typeof createReviewSchema>;

interface CreateReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  productImage?: string;
  onSubmitReview: (formData: FormData) => void;
  isLoading?: boolean;
}

export default function CreateReviewModal({
  isOpen,
  onClose,
  productName,
  productImage,
  onSubmitReview,
  isLoading = false,
}: CreateReviewModalProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateReviewFormValues>({
    resolver: zodResolver(createReviewSchema),
    defaultValues: { rating: 5, review: "", files: [] },
  });

  const files = useWatch({ control, name: "files" }) ?? [];

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  const closeModal = () => {
    if (isLoading) return;
    reset();
    onClose();
  };

  const submitReview = (data: CreateReviewFormValues) => {
    const formData = new FormData();

    formData.append("rating", String(data.rating));
    formData.append("review", data.review);

    data.files?.forEach((file) => {
      formData.append("files[]", file);
    });

    onSubmitReview(formData);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeModal();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Write Review</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(submitReview)}
          className="space-y-5 pt-2"
        >
          <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4">
            {productImage ? (
              <img
                src={productImage}
                alt={productName}
                className="size-14 shrink-0 rounded-md border object-cover"
              />
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-md border bg-muted">
                <ImageIcon className="size-6 text-muted-foreground" />
              </div>
            )}

            <p className="min-w-0 flex-1 truncate text-sm font-semibold">
              {productName}
            </p>
          </div>

          <ReviewRating
            control={control}
            error={errors.rating?.message}
          />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="review" className="text-sm font-medium">
                Review detail
              </label>
              <ReviewGuidelines />
            </div>

            <Textarea
              id="review"
              rows={4}
              placeholder="How was the quality? Was it good value and as described? Tell others about your delivery experience too."
              aria-invalid={!!errors.review}
              {...register("review")}
            />

            {errors.review?.message && (
              <p className="text-xs text-destructive">
                {errors.review.message}
              </p>
            )}
          </div>

          <ReviewImageUpload
            files={files}
            onChange={(updatedFiles) =>
              setValue("files", updatedFiles, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            error={errors.files?.message as string | undefined}
          />

          <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
            <p className="mb-1 font-semibold text-foreground">Important</p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Maximum 6 images, up to 5 MB each.</li>
              <li>Images may take up to 24 hours to be reviewed.</li>
              <li>Follow the Community Guidelines when posting reviews.</li>
            </ul>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={isLoading}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
