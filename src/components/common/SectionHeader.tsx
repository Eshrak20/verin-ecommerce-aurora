import type { ReactNode } from "react";

interface ISectionHeader {
    title: string;
    children: ReactNode;
}

const SectionHeader = ({ title, children }: ISectionHeader) => {
    return (
        <section
            className="mt-8 sm:mt-10"
            aria-labelledby={`${title}-products-title`}
        >
            <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
                <div>
                    <p data-reveal data-reveal-delay="0" className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">
                        Handpicked for you
                    </p>

                    <h2
                        data-reveal
                        data-reveal-delay="60"
                        id={`${title}-products-title`}
                        className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                    >
                        {title} Products
                    </h2>

                    <p data-reveal data-reveal-delay="120" className="mt-1 text-sm text-muted-foreground">
                        Discover our {title} products.
                    </p>
                </div>
            </div>

            <div data-reveal data-reveal-delay="180">
                {children}
            </div>
        </section>


    );
};

export default SectionHeader;