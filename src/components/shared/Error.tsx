import errorAnimation from "@/assets/lottie animations/Error animation.json";
import { Lottie } from "lottie-react";
import { CircleAlert, SearchCheck, X } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  isRouteErrorResponse,
  useLocation,
  useNavigate,
  useRouteError,
} from "react-router";
import { Button } from "../ui/button";

const Error = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeError = useRouteError();
  const errorDetailsDialog = useRef<HTMLDialogElement>(null);
  const isRouteError = isRouteErrorResponse(routeError);
  const statusCode = isRouteError ? routeError.status : routeError ? 500 : 404;
  const isNotFound = statusCode === 404;
  const pageTitle = isNotFound
    ? "Page not found | veringroup"
    : "Something went wrong | veringroup";
  const robotsDirective = isNotFound ? "noindex, follow" : "noindex, nofollow";
  const requestedUrl = `${location.pathname}${location.search}`;
  const errorSummary = isRouteError
    ? routeError.statusText ||
      `The request returned a ${statusCode} route error.`
    : routeError instanceof globalThis.Error
      ? routeError.message
      : isNotFound
        ? "No page is available at this address."
        : "An unexpected application error occurred.";

  useEffect(() => {
    const previousTitle = document.title;
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    const previousRobotsContent = robotsMeta?.content;
    const meta = robotsMeta ?? document.createElement("meta");

    if (!robotsMeta) {
      meta.name = "robots";
      document.head.append(meta);
    }

    document.title = pageTitle;
    meta.content = robotsDirective;

    return () => {
      document.title = previousTitle;
      if (previousRobotsContent === undefined) {
        meta.remove();
      } else {
        meta.content = previousRobotsContent;
      }
    };
  }, [pageTitle, robotsDirective]);

  const handleGoHome = () => {
    navigate("/");
  };

  const openErrorDetails = () => {
    errorDetailsDialog.current?.showModal();
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 -mt-8 py-8 md:px-6 md:-mt-4 md:py-10 lg:px-4 lg:-mt-8 lg:py-12">
      <section className="flex w-full max-w-lg flex-col items-center text-center">
        <div className="-mb-1 w-full max-w-xs md:-mb-2 md:max-w-sm lg:-mb-2 lg:max-w-sm">
          <Lottie
            src={errorAnimation}
            loop
            autoplay
            speed={0.35}
            className="h-64 w-full md:h-72 lg:h-80"
          />
        </div>

        <span className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground md:mb-3 md:text-sm lg:mb-3 lg:text-sm">
          {isNotFound ? "Page not found" : "Something went wrong"}
        </span>

        <h1 className="text-2xl font-bold tracking-tight md:text-3xl lg:text-3xl sm:text-4xl">
          {isNotFound
            ? "Oops! This page isn't here."
            : "Oops! We hit a little snag."}
        </h1>

        <p className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground md:mt-3 md:max-w-md md:text-sm md:leading-6 lg:mt-3 lg:max-w-md lg:text-sm lg:leading-6 sm:text-base">
          {isNotFound
            ? "We couldn't find the page you were looking for. Head home to continue shopping."
            : "We couldn't complete your request right now. Please try again or return to the homepage and continue shopping."}
        </p>

        <div className="mt-5 flex w-full max-w-xs flex-col gap-2 md:mt-7 md:max-w-none md:flex-row md:justify-center md:gap-3 lg:mt-7 lg:gap-3">
          <Button
            type="button"
            onClick={handleGoHome}
            className="w-full rounded-md bg-button-primary px-5 py-2.5 text-sm font-medium text-button-primary-foreground transition-colors hover:bg-button-primary/90 md:w-auto lg:w-auto">
            Back to Home
          </Button>

          <Button
            variant="outline"
            onClick={openErrorDetails}
            className="w-full rounded-md border border-primary bg-background px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:border-button-primary hover:bg-button-primary hover:text-button-primary-foreground md:w-auto lg:w-auto">
            <SearchCheck aria-hidden="true" />
            See Error Details
          </Button>
        </div>
      </section>

      <dialog
        ref={errorDetailsDialog}
        aria-labelledby="error-details-title"
        aria-describedby="error-details-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-button-primary/50">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3 text-left">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CircleAlert aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 id="error-details-title" className="text-lg font-semibold">
                Error details
              </h2>
              <p
                id="error-details-description"
                className="mt-1 text-sm text-muted-foreground">
                Route and indexing information for this page.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close error details"
            onClick={() => errorDetailsDialog.current?.close()}>
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="space-y-4 px-5 py-5 text-left sm:px-6">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/40 px-4 py-3">
            <span className="text-sm font-medium text-muted-foreground">
              Route status
            </span>
            <span className="rounded-md bg-destructive/10 px-2.5 py-1 text-sm font-semibold text-destructive">
              {statusCode} {isNotFound ? "Not Found" : "Error"}
            </span>
          </div>

          <dl className="divide-y divide-border rounded-lg border border-border">
            <div className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[8rem_1fr]">
              <dt className="text-muted-foreground">Requested URL</dt>
              <dd className="break-all font-medium">{requestedUrl}</dd>
            </div>
            <div className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[8rem_1fr]">
              <dt className="text-muted-foreground">Page title</dt>
              <dd className="wrap-break-word font-medium">{pageTitle}</dd>
            </div>
            <div className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[8rem_1fr]">
              <dt className="text-muted-foreground">Robots</dt>
              <dd className="font-medium">{robotsDirective}</dd>
            </div>
          </dl>

          <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-destructive">
              What happened
            </p>
            <p className="mt-1 wrap-break-word text-sm leading-6 text-foreground">
              {errorSummary}
            </p>
          </div>
        </div>
      </dialog>
    </main>
  );
};

export default Error;
