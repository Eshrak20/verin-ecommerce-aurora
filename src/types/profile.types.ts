import type { VerifyOtpProfile } from "@/types";

export interface EditProfileInitialData {
  name: string;
  phone: string | null;
  avatar?: string | null;
  gender: string | null;
  date_of_birth: string | null;
  address_line_1: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
}

export interface ProfileFormData {
  name: string;
  phone: string;
  gender: string;
  date_of_birth: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface EditProfileDialogProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: EditProfileInitialData;
}

export interface CropImageDialogProps {
  open: boolean;
  image: string | null;
  onOpenChange: (open: boolean) => void;
  onCropComplete: (file: File) => void;
}

export type ProfileData = VerifyOtpProfile;