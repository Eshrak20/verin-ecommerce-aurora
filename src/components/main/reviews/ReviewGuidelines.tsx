import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { HelpCircle, X } from "lucide-react";
import { useState } from "react";

const guidelines = {
    do: [
        "Focus only on the product and its features.",
        "Base the review on your own personal experience.",
        "Tell us “why” you feel a certain way about it.",
    ],
    dont: [
        "Share anything irrelevant to the product.",
        "Include fraudulent, false, misleading or deceptive information.",
        "Use profane, vulgar, obscene, defamatory, threatening, or discriminatory language.",
        "Share anyone’s personal information.",
        "Include any non-Lazada URLs.",
        "Include unauthorized trademarked or copyrighted content.",
    ],
};

export default function ReviewGuidelines() {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                render={
                    <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto gap-1 px-0 text-xs font-medium text-primary hover:underline"
                    >
                        <HelpCircle className="size-3.5" />
                        How to write a good review
                    </Button>
                }
            />

            <PopoverContent
                align="end"
                side="bottom"
                sideOffset={6}
                className="relative w-[320px] max-w-[calc(100vw-2rem)] rounded-md border bg-popover p-0 shadow-xl"
            >
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setOpen(false)}
                    aria-label="Close guidelines"
                    className="absolute right-2 top-2 z-10 size-7"
                >
                    <X className="size-4" />
                </Button>

                <div className="max-h-65 overflow-y-auto p-4 pr-10 text-left">
                    <div className="space-y-4 text-xs text-muted-foreground">
                        <section className="space-y-1.5">
                            <h4 className="font-semibold text-foreground">Do</h4>
                            <ul className="list-disc space-y-1 pl-4 leading-relaxed">
                                {guidelines.do.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </section>

                        <section className="space-y-1.5">
                            <h4 className="font-semibold text-foreground">Don't</h4>
                            <ul className="list-disc space-y-1 pl-4 leading-relaxed">
                                {guidelines.dont.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}