import { useGetAdvertisementPopupQuery } from "@/redux/api"; // আপনার RTK Query হুক ইম্পোর্ট করুন
import { X } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "ad_popup_shown";

const AdvertisementPopup = () => {
    const { data: response } = useGetAdvertisementPopupQuery();
    const popup = response?.data;

    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // ডেটা না থাকলে, ইনঅ্যাক্টিভ হলে, বা এই সেশনে আগেই দেখানো হয়ে থাকলে কিছু করবে না
        if (!popup || !popup.is_active) return;
        if (sessionStorage.getItem(STORAGE_KEY) === String(popup.id)) return;

        const startDelayMs = (popup.start_delay ?? 0) * 1000;
        const stayDelayMs = (popup.stay_delay ?? 0) * 1000;

        let closeTimer: ReturnType<typeof setTimeout>;

        const openTimer = setTimeout(() => {
            setIsOpen(true);
            sessionStorage.setItem(STORAGE_KEY, String(popup.id));

            // stay_delay সেট করা থাকলে নির্দিষ্ট সময় পর অটো বন্ধ হবে
            if (stayDelayMs > 0) {
                closeTimer = setTimeout(() => {
                    setIsOpen(false);
                }, stayDelayMs);
            }
        }, startDelayMs);

        return () => {
            clearTimeout(openTimer);
            if (closeTimer) clearTimeout(closeTimer);
        };
    }, [popup]);

    if (!isOpen || !popup) return null;

    const handleClose = () => {
        setIsOpen(false);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={popup.title}
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-300"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-transparent shadow-2xl animate-in zoom-in-95 duration-300"
            >
                {/* Close Button */}
                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close advertisement"
                    className="absolute right-2.5 top-2.5 z-10 flex size-8 cursor-pointer items-center justify-center rounded-md bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80"
                >
                    <X className="size-4" />
                </button>

                {/* Banner Image with Optional Link */}
                {popup.url ? (
                    <a
                        href={popup.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleClose}
                        className="block w-full"
                    >
                        <img
                            src={popup.image}
                            alt={popup.title}
                            className="max-h-[80vh] w-full rounded-2xl object-contain"
                        />
                    </a>
                ) : (
                    <img
                        src={popup.image}
                        alt={popup.title}
                        className="max-h-[80vh] w-full rounded-2xl object-contain"
                    />
                )}
            </div>
        </div>
    );
};

export default AdvertisementPopup;