// src/types/cart.types.ts

export interface CartVariantAttribute {
  attribute: string;
  value: string;
}

export interface CartVariantInfo {
  id?: number;
  sku?: string;
  price?: string;
  sale_price?: string;
  images?: string[];
  attributes?: CartVariantAttribute[];
}

export interface CartProductInfo {
  id?: number;
  name?: string;
  slug?: string;
}

export interface DeliveryCharge {
  inside_dhaka: number;
  outside_dhaka: number;
}

export interface CartItem {
  id: number;
  product_name: string;
  variant_name: string;
  sku: string;
  image: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  delivery_charge: DeliveryCharge;
  // Optional nested objects kept for backwards compatibility if needed
  product?: CartProductInfo;
  variant?: CartVariantInfo;
}

export interface CartData {
  id: number;
  items: CartItem[];
  items_count: number;
  total_quantity: number;
  subtotal: number;
  delivery_charge: DeliveryCharge;
  total_inside_dhaka: number;
  total_outside_dhaka: number;
}

export interface CartApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: CartData;
}

export interface AddToCartRequest {
  variant_id: number;
  quantity: number;
}