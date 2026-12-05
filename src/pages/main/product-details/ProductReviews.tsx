import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ProductReview, ProductReviewsData } from "@/types";
import { ArrowDown, Camera, MessageSquareText, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ProductReviewsProps {
  data?: ProductReviewsData;
  isLoading?: boolean;
  isError?: boolean;
  onWriteReview?: () => void;
  onPageChange?: (page: number) => void;
}

const ratingLabels: Record<number, string> = {
  5: "Excellent",
  4: "Good",
  3: "Average",
  2: "Poor",
  1: "Very poor",
};

const reviewTopics = ["Quality", "Value for money", "Description accuracy", "Delivery"];

const RatingStars = ({ rating, size = "size-4" }: { rating: number; size?: string }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        aria-hidden="true"
        className={`${size} ${index < Math.round(rating)
            ? "fill-primary text-primary"
            : "fill-transparent text-muted-foreground/40"
          }`}
      />
    ))}
  </span>
);

const ProductReviews = ({
  data,
  isLoading = false,
  isError = false,
  onWriteReview,
  onPageChange,
}: ProductReviewsProps) => {
  const [photoOnly, setPhotoOnly] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string } | null>(null);
  const [scrollState, setScrollState] = useState({ canScroll: false, hasMore: false, thumbHeight: 100, thumbTop: 0, progress: 0 });
  const [isScrollActive, setIsScrollActive] = useState(false);
  const reviewListRef = useRef<HTMLDivElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const dragOffsetRef = useRef<number | null>(null);
  const reviews = data?.reviews ?? [];
  console.log(reviews);
  
  const totalReviews = data?.pagination.total ?? reviews.length;
  const photoCount = reviews.filter((review) => review.files.length > 0).length;
  const visibleReviews = photoOnly
    ? reviews.filter((review) => review.files.length > 0)
    : reviews;
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map(
    (rating) => reviews.filter((review) => Math.round(review.rating) === rating).length,
  );

  const updateScrollState = () => {
    const element = reviewListRef.current;
    if (!element) return;

    const canScroll = element.scrollHeight > element.clientHeight + 8;
    const hasMore = canScroll && element.scrollTop + element.clientHeight < element.scrollHeight - 8;
    const progress = canScroll ? element.scrollTop / (element.scrollHeight - element.clientHeight) : 0;
    const thumbHeight = canScroll ? Math.max(14, (element.clientHeight / element.scrollHeight) * 100) : 100;
    const thumbTop = progress * (100 - thumbHeight);
    setScrollState((current) =>
      current.canScroll === canScroll && current.hasMore === hasMore &&
        current.thumbHeight === thumbHeight && current.thumbTop === thumbTop
        ? current
        : { canScroll, hasMore, thumbHeight, thumbTop, progress },
    );
  };

  const showActiveScrollbar = () => {
    setIsScrollActive(true);
    if (scrollIdleTimerRef.current !== null) window.clearTimeout(scrollIdleTimerRef.current);
    scrollIdleTimerRef.current = window.setTimeout(() => setIsScrollActive(false), 1000);
  };

  const scrollToPointer = (clientY: number) => {
    const element = reviewListRef.current;
    const track = scrollTrackRef.current;
    if (!element || !track) return;

    const trackBounds = track.getBoundingClientRect();
    const thumbPixels = (scrollState.thumbHeight / 100) * trackBounds.height;
    const availableTrack = trackBounds.height - thumbPixels;
    if (availableTrack <= 0) return;

    const thumbTop = Math.min(
      availableTrack,
      Math.max(0, clientY - trackBounds.top - (dragOffsetRef.current ?? thumbPixels / 2)),
    );
    element.scrollTop = (thumbTop / availableTrack) * (element.scrollHeight - element.clientHeight);
    showActiveScrollbar();
  };

  useEffect(() => {
    const element = reviewListRef.current;
    if (!element) return;

    const frame = window.requestAnimationFrame(updateScrollState);
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(element);
    window.addEventListener("resize", updateScrollState);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updateScrollState);
      if (scrollIdleTimerRef.current !== null) window.clearTimeout(scrollIdleTimerRef.current);
    };
  }, [data, photoOnly, isLoading, isError]);

  return (
    <section className="mt-8 scroll-mt-20" id="product-reviews" aria-labelledby="product-reviews-title">
      <Card className="gap-0 overflow-visible rounded-2xl border border-border/80 bg-card p-0 shadow-none">
        <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer feedback</p>
            <div className="mt-1.5 flex items-center gap-3">
              <h2 id="product-reviews-title" className="text-2xl font-bold tracking-tight text-foreground">
                Reviews
              </h2>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                {totalReviews}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Honest experiences from people who bought this product.
            </p>
          </div>

          <Button
            type="button"
            onClick={onWriteReview}
            className="h-10 w-full rounded-full px-5 font-semibold shadow-none sm:w-auto"
          >
            <Star className="mr-2 size-4" aria-hidden="true" />
            Write a Review
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-6 p-5 lg:grid-cols-[240px_minmax(0,1fr)]">
            <div className="h-56 animate-pulse rounded-2xl bg-muted/60" />
            <div className="space-y-4">
              {[1, 2].map((item) => <div key={item} className="h-40 animate-pulse rounded-2xl bg-muted/60" />)}
            </div>
          </div>
        ) : isError ? (
          <div className="px-5 py-16 text-center text-sm text-muted-foreground">
            Unable to load reviews. Please try again later.
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center sm:py-20">
            <div className="grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
              <MessageSquareText className="size-8" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">No reviews yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Share your experience and help the next customer decide.
            </p>
            <Button type="button" variant="outline" onClick={onWriteReview} className="mt-5 rounded-full">
              Write the first review
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 px-5 py-4 sm:px-7 sm:py-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
            <div className="h-fit lg:sticky lg:top-6 lg:self-start">
              <h3 className="mb-3 flex min-h-10 items-center text-base font-semibold text-foreground">
                Overall reviews
              </h3>
              <aside className="rounded-2xl border border-border/70 bg-card/60 p-5 shadow-none backdrop-blur-xl" aria-label="Rating summary">
                <div className="flex items-end gap-2">
                  <strong className="text-5xl font-bold leading-none tracking-tight text-foreground">
                    {averageRating.toFixed(1)}
                  </strong>
                  <span className="pb-1 text-sm text-muted-foreground">/ 5</span>
                </div>
                <div className="mt-3"><RatingStars rating={averageRating} size="size-5" /></div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {reviews.length === totalReviews
                    ? `Based on ${totalReviews} ${totalReviews === 1 ? "review" : "reviews"}`
                    : `Based on ${reviews.length} reviews shown`}
                </p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Overall product rating from customers.
                </p>
                <div className="mt-5 space-y-2.5 border-t border-border/70 pt-5">
                  {ratingCounts.map((count, index) => {
                    const rating = 5 - index;
                    return (
                      <div key={rating} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="w-21 shrink-0 font-medium" aria-label={`${rating} stars, ${ratingLabels[rating]}`}>
                          {rating} ★ {ratingLabels[rating]}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${(count / reviews.length) * 100}%` }}
                          />
                        </div>
                        <span className="w-5 text-right tabular-nums">{count}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-5 border-t border-border/70 pt-5">
                  <h4 className="text-xs font-semibold text-foreground">What to review</h4>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Helpful topics to cover in your review:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {reviewTopics.map((topic) => (
                      <span key={topic} className="rounded-full border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground/80">
                        {topic}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                    These topics are suggestions, not separate scores.
                  </p>
                </div>
              </aside>
            </div>

            <div className="relative min-w-0 lg:pr-8">
              <div
                id="customer-review-scroll-region"
                ref={reviewListRef}
                onScroll={() => {
                  updateScrollState();
                  showActiveScrollbar();
                }}
                className="review-scroll-region min-w-0 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-2 lg:focus-visible:rounded-lg lg:focus-visible:outline-2 lg:focus-visible:outline-primary"
                role="region"
                aria-label="Scrollable customer reviews"
                tabIndex={0}
              >
                <div className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-3 lg:sticky lg:top-0 lg:z-10 lg:bg-card/95 lg:backdrop-blur-sm">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-base font-semibold text-foreground">Customer reviews</h3>
                    {scrollState.canScroll && (
                      <span className="hidden items-center gap-1 text-xs font-medium text-primary lg:inline-flex">
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                        Scroll to browse
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-border/80 bg-background/70 p-1" aria-label="Filter reviews">
                    <button
                      type="button"
                      onClick={() => setPhotoOnly(false)}
                      aria-pressed={!photoOnly}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${!photoOnly ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      All ({reviews.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoOnly(true)}
                      aria-pressed={photoOnly}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${photoOnly ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      <Camera className="size-3.5" aria-hidden="true" />
                      Photos ({photoCount})
                    </button>
                  </div>
                </div>

                {visibleReviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                    No photo reviews in the reviews shown.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleReviews.map((review : ProductReview) => {
                      const reviewDate = new Date(review.created_at);
                      const initials = review.user_name.trim().charAt(0).toUpperCase() || "?";

                      return (
                        <article key={review.id} className="rounded-2xl border border-border/75 bg-white/75 p-4 sm:p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              {/* User Profile Avatar with Fallback */}
                              <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
                                {review.user_profile_photo ? (
                                  <img
                                    src={review.user_profile_photo}
                                    alt={review.user_name}
                                    className="size-full object-cover"
                                    onError={(e) => {
                                      // Fallback to text initials if image fails to load
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <span>{initials}</span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-foreground">{review.user_name}</p>
                                <div className="mt-1 flex items-center gap-2">
                                  <RatingStars rating={review.rating} />
                                  <span className="text-xs font-medium text-muted-foreground">{review.rating}/5</span>
                                </div>
                              </div>
                            </div>

                            <time dateTime={review.created_at} className="text-xs text-muted-foreground">
                              {reviewDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                            </time>
                          </div>

                          <p className="mt-4 whitespace-pre-line text-sm leading-6 text-foreground/85">
                            {review.review}
                          </p>

                          {review.files.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2.5" aria-label={`Photos from ${review.user_name}'s review`}>
                              {review.files.map((file, index) => (
                                <button
                                  key={`${file}-${index}`}
                                  type="button"
                                  onClick={() => setSelectedImage({ src: file, alt: `Photo ${index + 1} from ${review.user_name}'s review` })}
                                  aria-label={`Open photo ${index + 1} from ${review.user_name}'s review`}
                                  className="overflow-hidden rounded-xl border border-border bg-background outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                                >
                                  <img src={file} alt="" className="size-20 object-cover transition-transform hover:scale-105 sm:size-24" loading="lazy" />
                                </button>
                              ))}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}

                {data && data.pagination.last_page > 1 && (
                  <nav aria-label="Review pages" className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={data.pagination.current_page <= 1}
                      onClick={() => {
                        setPhotoOnly(false);
                        onPageChange?.(data.pagination.current_page - 1);
                      }}
                    >
                      Previous
                    </Button>
                    <span className="text-xs font-medium text-muted-foreground">
                      Page {data.pagination.current_page} of {data.pagination.last_page}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={data.pagination.current_page >= data.pagination.last_page}
                      onClick={() => {
                        setPhotoOnly(false);
                        onPageChange?.(data.pagination.current_page + 1);
                      }}
                    >
                      Next
                    </Button>
                  </nav>
                )}
              </div>

              {scrollState.canScroll && isScrollActive && (
                <div
                  ref={scrollTrackRef}
                  role="scrollbar"
                  aria-label="Scroll customer reviews"
                  aria-controls="customer-review-scroll-region"
                  aria-orientation="vertical"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(scrollState.progress * 100)}
                  tabIndex={0}
                  onPointerDown={(event) => {
                    const thumb = event.target;
                    dragOffsetRef.current = thumb instanceof HTMLElement && thumb.dataset.scrollThumb
                      ? event.clientY - thumb.getBoundingClientRect().top
                      : null;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    scrollToPointer(event.clientY);
                  }}
                  onPointerMove={(event) => {
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) scrollToPointer(event.clientY);
                  }}
                  onPointerUp={(event) => {
                    dragOffsetRef.current = null;
                    event.currentTarget.releasePointerCapture(event.pointerId);
                  }}
                  onPointerCancel={() => { dragOffsetRef.current = null; }}
                  onKeyDown={(event) => {
                    const element = reviewListRef.current;
                    if (!element) return;
                    const scrollStep = element.clientHeight * 0.7;
                    if (event.key === "ArrowDown" || event.key === "PageDown") element.scrollBy({ top: scrollStep, behavior: "smooth" });
                    else if (event.key === "ArrowUp" || event.key === "PageUp") element.scrollBy({ top: -scrollStep, behavior: "smooth" });
                    else if (event.key === "Home") element.scrollTo({ top: 0, behavior: "smooth" });
                    else if (event.key === "End") element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
                    else return;
                    event.preventDefault();
                  }}
                  className="absolute inset-y-0 right-1 hidden w-1 touch-none cursor-pointer rounded-full bg-muted-foreground/25 outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary lg:block"
                >
                  <div
                    data-scroll-thumb="true"
                    className="absolute inset-x-0 rounded-full bg-primary"
                    style={{ height: `${scrollState.thumbHeight}%`, top: `${scrollState.thumbTop}%` }}
                  />
                </div>
              )}

              {scrollState.hasMore && (
                <div className="pointer-events-none absolute inset-y-auto bottom-0 left-0 right-8 hidden h-14 items-end justify-center pb-2 lg:flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => reviewListRef.current?.scrollBy({ top: reviewListRef.current.clientHeight * 0.7, behavior: "smooth" })}
                    className="pointer-events-auto rounded-full border-primary/40 bg-card text-primary shadow-[0_2px_6px_rgba(43,36,32,0.14)] hover:bg-primary/10"
                  >
                    More reviews
                    <ArrowDown className="ml-1 size-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>

      <Dialog open={selectedImage !== null} onOpenChange={(open) => { if (!open) setSelectedImage(null); }}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-hidden p-3 sm:p-4">
          <DialogTitle className="sr-only">Review photo</DialogTitle>
          {selectedImage && (
            <img src={selectedImage.src} alt={selectedImage.alt} className="max-h-[80dvh] w-full rounded-lg object-contain" />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default ProductReviews;
