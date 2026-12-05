export { cn } from "cn";

export const formatUrlSlug = (text: string | null | undefined): string => {
    return (text ?? "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
};

export const stripParagraphTags = (text: string | null | undefined): string =>
    (text ?? "").replace(/<\/?p\b[^>]*>/gi, "").trim();

export const getStorageUrl = (path: string | null | undefined) => {
    const normalizedPath = path?.trim();
    if (!normalizedPath) return undefined;
    if (/^(?:https?:|data:|blob:|\/\/)/i.test(normalizedPath)) {
        return normalizedPath;
    }

    const backendBaseUrl = import.meta.env.VITE_BACKEND_BASE_URL;
    if (!backendBaseUrl) return normalizedPath;

    const storagePath = normalizedPath
        .replace(/^\/+/, "")
        .replace(/^storage\//, "");

    return new URL(
        `/storage/${storagePath}`,
        new URL(backendBaseUrl).origin,
    ).toString();
};

export const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
        remaining,
    ).padStart(2, "0")}`;
};

export const formatPrice = (price: number | undefined | null) =>
    new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 2,
    }).format(price ?? 0);
