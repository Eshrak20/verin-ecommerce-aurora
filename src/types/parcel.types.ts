import type { OrderPagination } from "./order.types";

export interface Parcel {
  id: number;
  order_id: number;
  order_number: string;
  courier: string;
  status: string;
  status_label: string;
  tracking_code: string | null;
  consignment_id: string | number | null;
  booked_at: string | null;
  delivered_at: string | null;
  updated_at: string | null;
}

export interface TrackingApiResponse<T> {
  success: boolean;
  message: string;
  code: number;
  data: T;
}

export interface ParcelList {
  parcels: Parcel[];
  pagination: OrderPagination;
}

export interface OrderTracking {
  order_id: number;
  order_number: string;
  order_status: string;
  parcels: Parcel[];
}

export interface GuestTrackingRequest {
  order_number: string;
  phone: string;
}

export type GuestOrderTracking =
  | {
      order_number: string;
      order_status?: string;
      status?: string;
      parcels?: Parcel[];
    }
  | {
      order: {
        order_number: string;
        order_status?: string;
        status?: string;
        parcels?: Parcel[];
      };
      parcels?: Parcel[];
    };
