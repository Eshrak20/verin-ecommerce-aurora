// Product details types

export interface ProductDetailAttribute {
  name: string;
  value: string;
}

export interface ProductDetailVariant {
  id: number;
  sku: string;
  unit: string;

  allow_decimal: boolean;
  decimal_places: number;
  minimum_sale_quantity: number;
  sale_quantity_increment: number;

  reserved_stock: number;
  stock: number;
  available_stock: number;

  price: number;
  regular_sale_price: number | null;
  sale_price: number;
  discount_percentage: number | null;

  is_flash_sale: boolean;
  flash_sale_name: string | null;
  flash_sale_starts_at: string | null;
  flash_sale_ends_at: string | null;
  flash_sale_quantity_limit: number | null;
  flash_sale_sold_quantity: number | null;
  flash_sale_remaining_quantity: number | null;

  attributes: ProductDetailAttribute[];
  images: string[];
}

export interface ProductDeliveryCharge {
  id: number;
  name: string;
  inside_dhaka_charge: number;
  outside_dhaka_charge: number;
}

export interface ProductDetails {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  category_name: string;
  subcategory_name: string;
  brand_name: string;
  delivery_charge: ProductDeliveryCharge;
  variants: ProductDetailVariant[];
}

export interface ProductDetailsApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: ProductDetails;
}

export interface ProductListRequest {
  category_id: number;
  subcategory_id?: number;
  brand_id?: number;
  attributes?: Record<string, string[]>;
  min_price?: number;
  max_price?: number;
  per_page: number;
  page: number;
}

export interface ProductListProduct {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  is_featured: boolean;
  is_active: boolean;
  category: string;
  sub_category: string;
  brand: string;
  variant: {
    sku: string;
    price: number;
    sale_price: number;
    images: string[];
  } | null;
}

export interface ProductListFilter {
  id: number;
  name: string;
  options: string[];
}

export interface ProductListResponse {
  success: boolean;
  message: string;
  data: {
    filters: ProductListFilter[];
    price: {
      min: number;
      max: number;
    };
    products: ProductListProduct[];
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  };
}