export interface FooterItem {
  id: number;
  title: string;
  slug: string;
  description: string;
}

export interface FooterCategory {
  id: number;
  name: string;
  slug: string;
  items: FooterItem[];
}

export interface FooterData {
  categories: FooterCategory[];
}

export interface FooterApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: FooterData;
}