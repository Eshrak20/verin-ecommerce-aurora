import {
    Attachment,
    AttachmentAction,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useUpdateProfileMutation } from "@/redux/api";
import { format, parseISO } from "date-fns";
import { CalendarIcon, ChevronDown, ImageIcon, Loader2, MapPin, Pencil, UploadCloud, UserRound, XIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { toast } from "sonner"; // <-- Added Sonner import

interface EditProfileDialogProps {
    isOpen: boolean;
    onClose: () => void;
    initialData: {
        name: string;
        phone: string;
        avatar?: string | null;
        gender: string;
        date_of_birth: string;
        address_line_1: string;
        address_line_2: string;
        city: string;
        state: string;
        postal_code: string;
        country: string;
    };
}

const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const calendarMonths = Array.from({ length: 12 }, (_, month) => ({
    value: String(month),
    label: format(new Date(2024, month, 1), "MMMM"),
}));

const createCroppedImage = async (
    imageSrc: string,
    pixelCrop: Area,
): Promise<File> => {
    const image = new Image();

    image.src = imageSrc;

    await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("Failed to load image."));
    });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("Canvas context is not available.");
    }

    canvas.width = Math.round(pixelCrop.width);
    canvas.height = Math.round(pixelCrop.height);

    context.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        canvas.width,
        canvas.height,
    );

    const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.92);
    });

    if (!blob) {
        throw new Error("Failed to generate cropped image.");
    }

    return new File([blob], "profile-photo.jpg", {
        type: "image/jpeg",
        lastModified: Date.now(),
    });
};

export const EditProfileDialog = ({ isOpen, onClose, initialData }: EditProfileDialogProps) => {
    const [updateProfile, { isLoading, error }] = useUpdateProfileMutation();
    const [formDataState, setFormDataState] = useState(initialData);
    const [calendarMonth, setCalendarMonth] = useState(() =>
        initialData.date_of_birth ? parseISO(initialData.date_of_birth) : new Date()
    );
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
    const [calendarMenu, setCalendarMenu] = useState<"month" | "year" | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(initialData.avatar || null);

    const [cropDialogOpen, setCropDialogOpen] = useState(false);
    const [cropImage, setCropImage] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] =
        useState<Area | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const calendarMenuRef = useRef<HTMLDivElement>(null);
    const [dialogContentElement, setDialogContentElement] = useState<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!calendarMenu) return;

        const closeOnOutsideClick = (event: PointerEvent) => {
            if (!calendarMenuRef.current?.contains(event.target as Node)) {
                setCalendarMenu(null);
            }
        };

        document.addEventListener("pointerdown", closeOnOutsideClick);
        return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
    }, [calendarMenu]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormDataState((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            toast.error("Please select a JPG, PNG or WebP image.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image size must be less than 2MB.");
            e.target.value = "";
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        setCropImage(imageUrl);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setCropDialogOpen(true);
    };

    const handleCropComplete = useCallback(
        (_: Area, croppedPixels: Area) => {
            setCroppedAreaPixels(croppedPixels);
        },
        [],
    );

    const handleApplyCrop = async () => {
        if (!cropImage || !croppedAreaPixels) {
            toast.error("Please select an image area to crop.");
            return;
        }

        try {
            const croppedFile = await createCroppedImage(
                cropImage,
                croppedAreaPixels,
            );

            const previewUrl = URL.createObjectURL(croppedFile);

            setAvatarFile(croppedFile);
            setAvatarPreview(previewUrl);
            setCropDialogOpen(false);

            URL.revokeObjectURL(cropImage);
            setCropImage(null);
        } catch {
            toast.error("Failed to crop image. Please try again.");
        }
    };

    const handleCancelCrop = () => {
        if (cropImage) {
            URL.revokeObjectURL(cropImage);
        }

        setCropImage(null);
        setCropDialogOpen(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleRemoveFile = () => {
        setAvatarFile(null);
        setAvatarPreview(initialData.avatar || null); // Revert to original
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        const data = new FormData();

        data.append("name", formDataState.name);
        data.append("phone", formDataState.phone || "");
        data.append("gender", formDataState.gender || "");
        data.append("date_of_birth", formDataState.date_of_birth || "");
        data.append("address_line_1", formDataState.address_line_1 || "");
        data.append("address_line_2", formDataState.address_line_2 || "");
        data.append("city", formDataState.city || "");
        data.append("state", formDataState.state || "");
        data.append("postal_code", formDataState.postal_code || "");
        data.append("country", formDataState.country || "");

        if (avatarFile) {
            data.append("avatar", avatarFile);
        }

        try {
            await updateProfile(data).unwrap();

            // Show Sonner success toast
            toast.success("Profile updated successfully!");

            onClose();
        } catch (err) {
            console.error("Failed to update profile", err);
            // Show Sonner error toast
            toast.error(getApiErrorMessage(err));
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
                <DialogContent
                    ref={setDialogContentElement}
                    closeButtonClassName="top-7 right-6 z-20 size-8 rounded-full bg-background/90 shadow-sm sm:top-8 sm:right-8"
                    className="grid min-w-0 max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden p-4 sm:max-w-3xl sm:gap-5 sm:p-6"
                >
                    <DialogHeader className="relative rounded-2xl border border-primary/10 bg-primary/4 p-4 pr-12 sm:p-5 sm:pr-14">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:size-10">
                                <UserRound className="size-4.5" />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-lg font-semibold text-primary sm:text-xl">Edit Profile</DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground sm:text-sm">
                                    Keep your personal information and address up to date.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="flex min-h-0 min-w-0 flex-1 flex-col">
                        <div className="min-h-0 min-w-0 -mr-3 flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-0.5 pb-5 pr-3 pt-1 sm:space-y-6 sm:px-1">
                            {error && (
                                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                                    {getApiErrorMessage(error, "Failed to update profile. Please try again.")}
                                </div>
                            )}

                            {/* Avatar & Attachment Upload Section */}
                            <div className="min-w-0 space-y-4 rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
                                <div className="space-y-1">
                                    <Label className="font-semibold text-foreground">Profile Picture</Label>
                                    <p className="text-xs text-muted-foreground">Choose a clear photo so people can recognize you.</p>
                                </div>

                                <div className="flex min-w-0 flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
                                    <div className="relative shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!avatarPreview) return;

                                                setCropImage(avatarPreview);
                                                setCrop({ x: 0, y: 0 });
                                                setZoom(1);
                                                setCroppedAreaPixels(null);
                                                setCropDialogOpen(true);
                                            }}
                                            className="group relative cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4"
                                            aria-label="Edit profile picture"
                                        >
                                            <Avatar className="size-32 border-4 border-background shadow-md">
                                                <AvatarImage src={avatarPreview as string} alt="Profile picture" />
                                                <AvatarFallback>
                                                    <UserRound className="size-10" />
                                                </AvatarFallback>
                                            </Avatar>

                                            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                <Pencil className="size-5" />
                                            </span>
                                        </button>
                                        <span className="absolute bottom-1 right-1 size-4 rounded-full border-2 border-background bg-primary" aria-hidden="true" />
                                    </div>

                                    <div className="w-full min-w-0 flex-1 space-y-3">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="group flex min-h-24 w-full min-w-0 items-center gap-4 rounded-2xl border border-dashed border-primary/30 bg-background px-4 py-4 text-left transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-5"
                                        >
                                            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                                                <UploadCloud className="size-5" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-semibold text-foreground">
                                                    {avatarFile ? "Choose a different photo" : "Upload a profile photo"}
                                                </span>
                                                <span className="mt-1 block text-xs text-muted-foreground">
                                                    Click to browse · JPG, PNG or GIF · Max 2MB
                                                </span>
                                            </span>
                                            <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                                Browse
                                            </span>
                                        </button>

                                        {avatarFile && (
                                            <Attachment className="w-full min-w-0 border-primary/20 bg-background">
                                                <AttachmentMedia className="text-primary">
                                                    <ImageIcon className="h-4 w-4" />
                                                </AttachmentMedia>
                                                <AttachmentContent>
                                                    <AttachmentTitle className="text-primary">{avatarFile.name}</AttachmentTitle>
                                                    <AttachmentDescription>{formatBytes(avatarFile.size)}</AttachmentDescription>
                                                </AttachmentContent>
                                                <AttachmentActions>
                                                    <AttachmentAction
                                                        type="button"
                                                        onClick={handleRemoveFile}
                                                        aria-label="Remove image"
                                                        className="text-muted-foreground hover:text-destructive"
                                                    >
                                                        <XIcon className="h-4 w-4" />
                                                    </AttachmentAction>
                                                </AttachmentActions>
                                            </Attachment>
                                        )}
                                    </div>
                                </div>

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept="image/*"
                                    className="hidden"
                                />
                            </div>

                            <div className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 sm:gap-x-5">
                                <div className="space-y-1 sm:col-span-2">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                        <UserRound className="size-4 text-primary" />
                                        Personal details
                                    </div>
                                    <p className="text-xs text-muted-foreground">Basic information used for your account.</p>
                                </div>

                                {/* Account Info */}
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-black">Full Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        value={formDataState.name}
                                        onChange={handleInputChange}
                                        className="min-w-0 border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="text-black">Phone</Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        value={formDataState.phone}
                                        onChange={handleInputChange}
                                        className="min-w-0 border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>

                                {/* Personal Details */}
                                <div className="space-y-2">
                                    <Label htmlFor="gender" className="text-black">Gender</Label>

                                    <Select
                                        value={formDataState.gender}
                                        onValueChange={(val) => setFormDataState(prev => ({ ...prev, gender: val || "" }))}
                                    >
                                        <SelectTrigger
                                            id="gender"
                                            className="w-full min-w-0 border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                        >
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent className="border-gray-300">
                                            <SelectItem value="Male" className="focus:bg-primary/10 focus:text-primary cursor-pointer">
                                                Male
                                            </SelectItem>
                                            <SelectItem value="Female" className="focus:bg-primary/10 focus:text-primary cursor-pointer">
                                                Female
                                            </SelectItem>
                                            {/* <SelectItem value="Other" className="focus:bg-primary/10 focus:text-primary cursor-pointer">
                                        Other
                                    </SelectItem> */}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2 flex flex-col">
                                    <Label htmlFor="date_of_birth" className="text-black">Date of Birth</Label>

                                    <Popover
                                        open={isDatePickerOpen}
                                        onOpenChange={(open) => {
                                            setIsDatePickerOpen(open);
                                            setCalendarMenu(null);
                                        }}
                                    >
                                        <PopoverTrigger className={`flex h-10 w-full min-w-0 items-center justify-start rounded-xl border border-gray-300 bg-background px-3 py-2 text-sm ring-offset-background transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50 ${!formDataState.date_of_birth ? "text-muted-foreground" : "text-black"}`}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {formDataState.date_of_birth ? (
                                                format(parseISO(formDataState.date_of_birth), "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="relative flex max-h-[min(28rem,var(--available-height))] w-[min(22rem,calc(100vw-4rem))] max-w-[calc(100vw-4rem)] flex-col overflow-hidden rounded-2xl border border-primary/20 p-2 shadow-xl"
                                            align="end"
                                            collisionBoundary={dialogContentElement ?? undefined}
                                            collisionPadding={12}
                                            collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "end" }}
                                        >
                                            <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-border/70 px-1 pb-2">
                                                <button
                                                    type="button"
                                                    aria-label="Choose month"
                                                    aria-expanded={calendarMenu === "month"}
                                                    onClick={() => setCalendarMenu((menu) => menu === "month" ? null : "month")}
                                                    className="flex h-9 min-w-0 items-center justify-between rounded-xl border border-gray-300 bg-background px-3 text-sm text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                                >
                                                    <span className="truncate">{format(calendarMonth, "MMMM")}</span>
                                                    <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Choose year"
                                                    aria-expanded={calendarMenu === "year"}
                                                    onClick={() => setCalendarMenu((menu) => menu === "year" ? null : "year")}
                                                    className="flex h-9 min-w-0 items-center justify-between rounded-xl border border-gray-300 bg-background px-3 text-sm text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                                >
                                                    <span>{calendarMonth.getFullYear()}</span>
                                                    <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                                                </button>
                                            </div>
                                            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                                                <Calendar
                                                    mode="single"
                                                    month={calendarMonth}
                                                    onMonthChange={setCalendarMonth}
                                                    selected={formDataState.date_of_birth ? parseISO(formDataState.date_of_birth) : undefined}
                                                    startMonth={new Date(1900, 0)}
                                                    endMonth={new Date()}
                                                    disabled={{ after: new Date() }}
                                                    onSelect={(date) => {
                                                        setFormDataState(prev => ({
                                                            ...prev,
                                                            date_of_birth: date ? format(date, "yyyy-MM-dd") : ""
                                                        }));
                                                        if (date) setCalendarMonth(date);
                                                        setCalendarMenu(null);
                                                    }}
                                                    className="w-full [--cell-size:--spacing(9)] [&_.rdp-day_selected]:bg-primary [&_.rdp-day_selected]:text-primary-foreground [&_.rdp-day_selected:hover]:bg-primary/90"
                                                />
                                            </div>
                                            {calendarMenu && (
                                                <div
                                                    ref={calendarMenuRef}
                                                    role="group"
                                                    aria-label={calendarMenu === "month" ? "Choose a month" : "Choose a year"}
                                                    className="absolute left-1/2 top-12 z-20 max-h-[min(20rem,calc(100dvh-6rem))] w-3/5 -translate-x-1/2 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 shadow-xl"
                                                >
                                                    {calendarMenu === "month"
                                                        ? calendarMonths.map((month) => {
                                                            const monthValue = Number(month.value);
                                                            const isDisabled =
                                                                calendarMonth.getFullYear() === new Date().getFullYear() &&
                                                                monthValue > new Date().getMonth();
                                                            const isSelected = calendarMonth.getMonth() === monthValue;

                                                            return (
                                                                <button
                                                                    key={month.value}
                                                                    type="button"
                                                                    disabled={isDisabled}
                                                                    aria-pressed={isSelected}
                                                                    onClick={() => {
                                                                        setCalendarMonth((current) =>
                                                                            new Date(current.getFullYear(), monthValue, 1)
                                                                        );
                                                                        setCalendarMenu(null);
                                                                    }}
                                                                    className={`flex h-9 w-full items-center rounded-lg px-3 text-left text-sm transition-colors hover:bg-primary/10 hover:text-primary disabled:pointer-events-none disabled:opacity-40 ${isSelected ? "bg-primary/10 font-semibold text-primary" : "text-foreground"}`}
                                                                >
                                                                    {month.label}
                                                                </button>
                                                            );
                                                        })
                                                        : Array.from(
                                                            { length: new Date().getFullYear() - 1899 },
                                                            (_, index) => new Date().getFullYear() - index
                                                        ).map((year) => {
                                                            const isSelected = calendarMonth.getFullYear() === year;

                                                            return (
                                                                <button
                                                                    key={year}
                                                                    type="button"
                                                                    aria-pressed={isSelected}
                                                                    onClick={() => {
                                                                        setCalendarMonth((current) =>
                                                                            new Date(year, current.getMonth(), 1)
                                                                        );
                                                                        setCalendarMenu(null);
                                                                    }}
                                                                    className={`flex h-9 w-full items-center rounded-lg px-3 text-left text-sm transition-colors hover:bg-primary/10 hover:text-primary ${isSelected ? "bg-primary/10 font-semibold text-primary" : "text-foreground"}`}
                                                                >
                                                                    {year}
                                                                </button>
                                                            );
                                                        })}
                                                </div>
                                            )}
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                {/* Address */}
                                <div className="space-y-1 pt-1 sm:col-span-2">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                        <MapPin className="size-4 text-primary" />
                                        Address details
                                    </div>
                                    <p className="text-xs text-muted-foreground">Add the address you would like associated with your profile.</p>
                                </div>

                                <div className="min-w-0 space-y-2 sm:col-span-2">
                                    <Label htmlFor="address_line_1" className="text-black">Address Line 1</Label>
                                    <Input
                                        id="address_line_1"
                                        name="address_line_1"
                                        value={formDataState.address_line_1}
                                        onChange={handleInputChange}
                                        className="border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>
                                <div className="min-w-0 space-y-2 sm:col-span-2">
                                    <Label htmlFor="address_line_2" className="text-black">Address Line 2</Label>
                                    <Input
                                        id="address_line_2"
                                        name="address_line_2"
                                        value={formDataState.address_line_2}
                                        onChange={handleInputChange}
                                        className="border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="city" className="text-black">City</Label>
                                    <Input
                                        id="city"
                                        name="city"
                                        value={formDataState.city}
                                        onChange={handleInputChange}
                                        className="border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="state" className="text-black">State / Province</Label>
                                    <Input
                                        id="state"
                                        name="state"
                                        value={formDataState.state}
                                        onChange={handleInputChange}
                                        className="border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="postal_code" className="text-black">Postal Code</Label>
                                    <Input
                                        id="postal_code"
                                        name="postal_code"
                                        value={formDataState.postal_code}
                                        onChange={handleInputChange}
                                        className="border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="country" className="text-black">Country</Label>
                                    <Input
                                        id="country"
                                        name="country"
                                        value={formDataState.country}
                                        onChange={handleInputChange}
                                        className="border-gray-300 text-black focus-visible:border-primary focus-visible:ring-primary"
                                    />
                                </div>
                            </div>

                        </div>

                        {/* Keep actions available while the form fields scroll. */}
                        <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t bg-popover px-4 pb-0 pt-3 sm:-mx-6 sm:px-6 sm:pt-4">
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
            <Dialog open={cropDialogOpen} onOpenChange={(open) => {
                if (!open) handleCancelCrop();
            }}>
                <DialogContent className="w-[calc(100%-2rem)] max-w-lg overflow-hidden p-4 sm:p-6">
                    <DialogHeader>
                        <DialogTitle>Crop Profile Picture</DialogTitle>
                        <DialogDescription>
                            Adjust your photo to get the perfect profile picture.
                        </DialogDescription>
                    </DialogHeader>

                    {cropImage && (
                        <>
                            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-black">
                                <Cropper
                                    image={cropImage}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1}
                                    cropShape="round"
                                    showGrid={false}
                                    onCropChange={setCrop}
                                    onZoomChange={setZoom}
                                    onCropComplete={handleCropComplete}
                                />
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label>Zoom</Label>
                                    <span className="text-xs text-muted-foreground">
                                        {zoom.toFixed(1)}x
                                    </span>
                                </div>

                                <Slider
                                    min={1}
                                    max={3}
                                    step={0.1}
                                    value={[zoom]}
                                    onValueChange={(value) => {
                                        setZoom(Array.isArray(value) ? value[0] : value);
                                    }}
                                />
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleCancelCrop}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="button"
                                    onClick={handleApplyCrop}
                                >
                                    Apply Crop
                                </Button>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
};