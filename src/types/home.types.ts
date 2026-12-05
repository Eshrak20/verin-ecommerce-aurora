export interface IHomeBanner {
  id: number;
  banner_name: string;
  banner_image: string;
  is_active: boolean;
  is_slide: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface IHomeCategory {
  id: number;
  name: string;
  slug: string;
  image: string;
  is_active: boolean;
}

export interface FeaturedProduct {
  id: number;
  name: string;
  slug: string;
  image: string;
  category_name: string;
  subcategory_name: string;
  brand_name: string | null;
  sku: string;
  unit: string;
  avg_rating: number;
  total_review: number;
  price: number;
  regular_sale_price: number;
  sale_price: number;
  discount_percentage: number;
  is_flash_sale: boolean;
  flash_sale_name: string | null;
  flash_sale_starts_at: string | null;
  flash_sale_ends_at: string | null;
  flash_sale_quantity_limit: number | null;
  flash_sale_sold_quantity: number | null;
  flash_sale_remaining_quantity: number | null;
}

export interface FlashSaleInfo {
  name: string;
  description: string;
}

export interface FlashSaleProduct {
  id: number;
  name: string;
  slug: string;
  image: string;
  category_name: string;
  subcategory_name: string;
  brand_name: string | null;
  sku: string;
  unit: string;
  price: number;
  avg_rating: number;
  total_review: number;
  regular_sale_price: number;
  sale_price: number;
  discount_percentage: number;
  is_flash_sale: boolean;
  flash_sale_name: string | null;
  flash_sale_starts_at: string | null;
  flash_sale_ends_at: string | null;
  flash_sale_quantity_limit: number | null;
  flash_sale_sold_quantity: number | null;
  flash_sale_remaining_quantity: number | null;
}

export interface FlashSaleData {
  flash_sale: FlashSaleInfo;
  products: FlashSaleProduct[];
}

export interface IHomeData {
  banners: IHomeBanner[];
  categories: IHomeCategory[];

  best_sale: FeaturedProduct[];
  featured_products: FeaturedProduct[];
  new_arrivals: FeaturedProduct[];
  flash_sale: FlashSaleData;
}

export interface HomeApiResponse {
  code: number;
  success: boolean;
  message: string;
  data: IHomeData;
}


export interface AdvertisementPopupData {
  id: number;
  title: string;
  image: string;
  url: string | null;
  start_delay: number;
  stay_delay: number; 
  is_active: boolean;
}

export interface AdvertisementPopupResponse {
  success: boolean;
  message: string;
  code: number;
  data: AdvertisementPopupData | null;
}
