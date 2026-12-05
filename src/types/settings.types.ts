export interface SettingAddress {
  address: string;
  map_url: string | null;
}

export interface SettingPhone {
  phone: string;
}

export interface SettingEmail {
  email: string;
}

export interface SettingSocialLink {
  platform: string | null;
  url: string;
  icon: string | null;
}

export interface SettingLogo {
  light_theme: string | null;
  dark_theme: string | null;
  favicon: string | null;
}

export interface SettingsData {
  id: number;
  company_name: string;
  short_description: string;
  copyright_text: string;
  addresses: SettingAddress[];
  phones: SettingPhone[];
  emails: SettingEmail[];
  social_links: SettingSocialLink[];
  download_options: unknown[];
  logo: SettingLogo | null;
}

export interface SettingsApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: SettingsData;
}