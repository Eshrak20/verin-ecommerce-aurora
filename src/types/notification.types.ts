export type NotificationCategory = "order" | "inventory" | "promotion" | "system";

export interface CustomerNotification {
  id: number | string;
  title: string;
  body: string;
  category: NotificationCategory;
  read_at: string | null;
  created_at: string;
  order_id?: number | string | null;
  order_number?: string | null;
  action_url?: string | null;
  data?: Record<string, unknown> | null;
}

export interface NotificationsResponse {
  success?: boolean;
  message?: string;
  data?: {
    data?: CustomerNotification[];
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    next_page_url?: string | null;
  } | CustomerNotification[];
  notifications?: CustomerNotification[];
  unread_count?: number;
  meta?: { current_page?: number; last_page?: number; total?: number };
}

export interface UnreadCountResponse {
  success?: boolean;
  data?: { unread_count?: number } | number;
  unread_count?: number;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
  vapidKey?: string;
  vapid_key?: string;
}

export interface FirebaseConfigResponse {
  success?: boolean;
  data?: FirebaseConfig | { firebase_config?: FirebaseConfig };
  config?: FirebaseConfig;
}
