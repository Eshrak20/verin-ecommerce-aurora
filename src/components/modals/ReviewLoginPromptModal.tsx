import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { MessageSquareText } from "lucide-react";
import { Link } from "react-router";

interface ReviewLoginPromptModalProps {
  title: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  returnTo: string;
}

const ReviewLoginPromptModal = ({
  title,
  isOpen,
  onOpenChange,
  returnTo,
}: ReviewLoginPromptModalProps) => (
  <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent
      className="gap-7 rounded-3xl border border-border/80 bg-card p-6 shadow-2xl sm:max-w-xl sm:p-9"
      closeButtonClassName="right-4 top-4 size-10 rounded-full border border-primary/20 bg-primary/10 text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <DialogHeader className="gap-4 pr-8">
        <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary sm:size-16">
          <MessageSquareText
            className="size-7 sm:size-8"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>
        <div className="space-y-2">
          <DialogTitle className="text-xl font-semibold leading-tight sm:text-2xl">
            Sign in to {title}
          </DialogTitle>
          <DialogDescription className="max-w-md text-sm leading-relaxed sm:text-base">
            Please log in to share your experience. After signing in or creating
            an account, we’ll bring you back here to complete your review.
          </DialogDescription>
        </div>
      </DialogHeader>

      <DialogFooter className="gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full rounded-full text-base transition-all hover:border-primary/40 hover:bg-primary/10 hover:text-primary sm:w-auto sm:min-w-32"
          onClick={() => onOpenChange(false)}
        >
          Later
        </Button>
        <Link
          to="/login"
          state={{ from: returnTo, returnAction: "write-review" }}
          onClick={() => onOpenChange(false)}
          className={cn(
            buttonVariants({ size: "lg" }),
            "w-full rounded-full text-base transition-all hover:-translate-y-0.5 hover:bg-button-primary/90 hover:shadow-md sm:w-auto sm:min-w-32",
          )}
        >
          Login
        </Link>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default ReviewLoginPromptModal;
