import type {
    EditProfileInitialData,
    ProfileFormData,
} from "@/types";

export const getProfileFormData = (
    data: EditProfileInitialData,
): ProfileFormData => ({
    name: data.name ?? "",
    phone: data.phone ?? "",
    gender: data.gender ?? "",
    date_of_birth: data.date_of_birth ?? "",
    address_line_1: data.address_line_1 ?? "",
    address_line_2: data.address_line_2 ?? "",
    city: data.city ?? "",
    state: data.state ?? "",
    postal_code: data.postal_code ?? "",
    country: data.country ?? "",
});