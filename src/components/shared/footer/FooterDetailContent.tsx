import type { FooterDetailItem } from "@/types";

const FooterDetailContent = ({ details }: { details: FooterDetailItem; }) => {
  return (
    <section className="min-h-[60vh] bg-background px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
      <article className="mx-auto w-full max-w-5xl rounded-3xl border border-primary/15 bg-transparent px-6 py-8 shadow-[0_24px_70px_rgba(43,36,32,0.08)] backdrop-blur-xl sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <header className="mb-8 space-y-3 sm:mb-10">
          {details.category?.name && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {details.category.name}
            </p>
          )}
          <h1 className="max-w-3xl font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl">
            {details.title}
          </h1>
          <div className="h-px w-16 bg-primary/50" aria-hidden="true" />
        </header>

        {details.description && (
          <div
            className="legal-content text-base leading-7 text-muted-foreground sm:text-[17px] sm:leading-8
              [&_h1]:mb-5 [&_h1]:mt-10 [&_h1]:font-serif [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:text-foreground
              [&_h2]:mb-4 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-foreground
              [&_h3]:mb-3 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-foreground
              [&_h4]:mb-3 [&_h4]:mt-7 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-foreground
              [&_p]:my-4 [&_p]:leading-7 sm:[&_p]:leading-8
              [&_strong]:font-semibold [&_strong]:text-foreground
              [&_ul]:my-5 [&_ul]:ml-6 [&_ul]:list-disc [&_ul]:space-y-2
              [&_ol]:my-5 [&_ol]:ml-6 [&_ol]:list-decimal [&_ol]:space-y-2
              [&_li]:pl-1 [&_li]:leading-7 sm:[&_li]:leading-8
              [&_hr]:my-8 [&_hr]:border-border/70
              [&_em]:italic
              [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:opacity-80
              [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-foreground/80"
            dangerouslySetInnerHTML={{ __html: details.description }}
          />
        )}
      </article>
    </section>
  );
};

export default FooterDetailContent;