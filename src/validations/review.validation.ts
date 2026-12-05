import z from "zod";

export const createReviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating between 1 and 5").max(5),
  review: z.string().min(5, "Review must be at least 5 characters long"),
  files: z
    .array(z.instanceof(File))
    .max(6, "You can upload a maximum of 6 images")
    .optional(),
});