import { useGetSettingsQuery } from "@/redux/api";

export const useSettings = () => {
  const { data, isLoading, isError } = useGetSettingsQuery();
  const settings = data?.data;

  return {
    settings,
    companyName: settings?.company_name?.trim(),
    logoUrl: settings?.logo?.light_theme,
    isLoading,
    isError,
  };
};