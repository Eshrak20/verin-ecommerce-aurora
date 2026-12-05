export interface AddProductWishlistApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: {
    product_id: number;
    slug: string;
    is_wishlisted: boolean;
    total_wishlist: number;
  };
}


export interface ProductWishlistStatusResponse {
  success: boolean;
  message: string;
  code: number;
  data: {
    product_id: number;
    slug: string;
    is_wishlisted: boolean;
  };
}



// for my wishlist page
export interface WishlistAttribute {
  id: number;
  name: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface WishlistAttributeValue {
  id: number;
  attribute_id: number;
  value: string;
  unit_id: number | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  pivot: {
    variant_id: number;
    attribute_value_id: number;
  };
  attribute: WishlistAttribute;
}

export interface WishlistUnit {
  id: number;
  name: string;
  code: string;
  symbol: string;
}

export interface WishlistVariant {
  id: number;
  product_id: number;
  product_color_gallery_id: number | null;
  unit_id: number | null;
  sku: string;
  price: string;
  sale_price: string;
  minimum_sale_quantity: string;
  sale_quantity_increment: string;
  low_stock_threshold: number;
  images: string[];
  status: boolean;
  product_color_gallery: unknown | null;
  unit: WishlistUnit | null;
  attribute_values: WishlistAttributeValue[];
  flash_sales: unknown[];
}

export interface WishlistCategory {
  id: number;
  name: string;
}

export interface WishlistBrand {
  id: number;
  name: string;
}

export interface WishlistProduct {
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
  available_stock: number;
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

export interface WishlistPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface WishlistApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: {
    products: WishlistProduct[];
    total_wishlist: number;
    pagination: WishlistPagination;
  };
}


export interface WishlistCountApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: {
    total_wishlist: number;
  };
}