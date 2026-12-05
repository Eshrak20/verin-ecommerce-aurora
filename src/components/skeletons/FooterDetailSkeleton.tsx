
import { Skeleton } from '../ui/skeleton';

const FooterDetailSkeleton = () => {
  return (
    <section className="min-h-[60vh] bg-background px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-5xl rounded-3xl border border-primary/15 bg-transparent px-6 py-8 shadow-[0_24px_70px_rgba(43,36,32,0.08)] backdrop-blur-xl sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div className="mb-10 space-y-4">
          <Skeleton className="h-3 w-32 bg-primary/10" />
          <Skeleton className="h-10 w-2/3 bg-foreground/10" />
          <Skeleton className="h-px w-16 bg-primary/30" />
        </div>

        <div className="space-y-4">
          <Skeleton className="h-4 w-full bg-foreground/10" />
          <Skeleton className="h-4 w-11/12 bg-foreground/10" />
          <Skeleton className="h-4 w-4/5 bg-foreground/10" />

          <div className="space-y-4 pt-6">
            <Skeleton className="h-7 w-1/3 bg-foreground/10" />
            <Skeleton className="h-4 w-full bg-foreground/10" />
            <Skeleton className="h-4 w-5/6 bg-foreground/10" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default FooterDetailSkeleton;