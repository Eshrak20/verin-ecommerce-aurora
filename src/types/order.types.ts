// src/types/order.types.ts

export interface ShippingAddress {
  address: string;
  city: string;
  district: string;
}

interface OrderCustomerFields {
  customer_name: string;
  customer_email?: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  delivery_area: "inside_dhaka" | "outside_dhaka";
  payment_method: "cod" | "sslcommerz" | "manual";
  payment_provider?: string;
  transaction_id?: string;
  customer_note?: string;
}

export type CreateOrderRequest = OrderCustomerFields & (
  | { items: { variant_id: number; quantity: number }[]; cart_item_ids?: never; coupon_code?: never }
  | { cart_item_ids: number[]; items?: never; coupon_code?: string }
);

export interface CheckoutPaymentMethods {
  cod: { enabled: boolean };
  sslcommerz: { enabled: boolean };
  manual: { enabled: boolean; providers: Record<string, string> };
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface OrderPricing {
  subtotal: number;
  discount_amount: number;
  shipping_charge: number;
  tax_amount: number;
  total_amount: number;
  currency: string;
}

export interface OrderItemDetail {
  id: number;
  product_id: number;
  variant_id: number;
  product_name: string;
  variant_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  sku: string;
  discount_amount: number;
}

export interface OrderPayment {
  id: number;
  method: string;
  status: string;
  amount: number;
  currency: string;
  transaction_id: string | null;
}

export interface OrderStatusHistory {
  old_status: string;
  new_status: string;
  source: string;
  note: string;
  created_at: string;
}

export interface OrderCancellationInfo {
  eligible: boolean;
  deadline: string;
  reason: string;
}

export interface OrderData {
  id: number;
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  customer: OrderCustomer;
  shipping_address: ShippingAddress;
  pricing: OrderPricing;
  items: OrderItemDetail[];
  payment: OrderPayment;
  payment_redirect_url?: string | null;
  customer_note: string | null;
  status_history: OrderStatusHistory[];
  cancellation?: OrderCancellationInfo;
}

export interface OrderApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: OrderData;
}

export interface OrderItemSummary {
  product_name: string;
  variant_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface OrderListItem {
  id: number;
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  items_count: number;
  total_quantity: number;
  items: OrderItemSummary[];
}

export interface OrderPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  has_more_pages: boolean;
}

export interface OrdersApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: {
    orders: OrderListItem[];
    pagination: OrderPagination;
  };
}

export interface CancelOrderRequest {
  orderId: number | string;
  reason: string;
}

export interface CancelOrderResponse {
  success: boolean;
  message: string;
  code: number;
  data: {
    id: number;
    order_number: string;
    status: string;
    payment_method: string;
    payment_status: string;
    total_amount: number;
    currency: string;
    created_at: string;
    cancelled_at: string;
  };
}