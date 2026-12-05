// src/components/Navbar/types.ts

export interface SubCategoryItem {
  id: string;
  name: string;
  href: string;
}

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  subCategories: string[];
}

export interface NavbarBrand {
  id: number;
  name: string;
}

export interface NavbarSubCategory {
  id: number;
  name: string;
  brands: NavbarBrand[];
}

export interface NavbarCategory {
  id: number;
  name: string;
  sub_categories: NavbarSubCategory[];
}

export interface NavbarResponse {
  success: boolean;
  message: string;
  data: NavbarCategory[];
  code: number;
}


export interface ProductSearchRequest {
  q: string;
  per_page?: number;
  page?: number;
}

export interface ProductSearchItem {
  id: number;
  name: string;
  slug: string;
  sku: string;
  image: string;
  sale_price?: number;
  price?: number;
  category?: string;
  subcategory?: string;
  brand?: string;
}

export interface ProductSearchResponse {
  success: boolean;
  message: string;
  data: {
    products: ProductSearchItem[];
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  };
}