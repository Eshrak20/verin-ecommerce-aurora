export interface FooterDetailItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface FooterDetailCategory {
  id: number;
  name: string;
  slug: string;
  items: FooterDetailItem[];
}

export interface FooterDetailData {
  categories: FooterDetailCategory[];
}

export interface FooterDetailApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: FooterDetailItem;
}

export interface FooterDetailListApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: FooterDetailData;
}