import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type Messaging,
} from "firebase/messaging";
import { initializeApp, getApps } from "firebase/app";
import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { baseApi } from "@/redux/api/base.api";
import {
  normalizeFirebaseConfig,
  useGetFirebaseConfigQuery,
  useRegisterPushSubscriptionMutation,
  useRemovePushSubscriptionMutation,
} from "@/redux/api/notifications.api";
import { getNotificationDeviceId } from "@/lib/notification-device";
import { playCustomerNotificationSound } from "@/lib/notification-sound";
import type { NotificationCategory } from "@/types/notification.types";

const preferenceKey = (userKey: string) => `customer-notification-preferences:${userKey}`;
const pushEnabledKey = (userKey: string) => `customer-push-enabled:${userKey}`;
const subscriptionKey = (userKey: string) => `customer-push-subscription-id:${userKey}`;
export interface NotificationPreferences {
  order: boolean;
  promotion: boolean;
  inventory: boolean;
  system: boolean;
}

const defaultPreferences: NotificationPreferences = {
  order: true,
  promotion: false,
  inventory: false,
  system: true,
};

interface NotificationContextValue {
  preferences: NotificationPreferences;
  updatePreference: (category: NotificationCategory, enabled: boolean) => void;
  notificationsEnabled: boolean;
  permission: NotificationPermission | "unsupported";
  enableNotifications: () => Promise<void>;
  disableNotifications: () => Promise<void>;
  firebaseError: boolean;
}

export const NotificationContext = createContext<NotificationContextValue | null>(null);

const getPreferences = (userKey: string): NotificationPreferences => {
  try {
    return { ...defaultPreferences, ...JSON.parse(localStorage.getItem(preferenceKey(userKey)) ?? "{}") };
  } catch {
    return defaultPreferences;
  }
};

const actionForMessage = (payload: { action_url?: string }) => {
  return payload.action_url && !payload.action_url.includes("/admin")
    ? payload.action_url
    : undefined;
};

const isCustomerOrderAction = (actionUrl?: string) => {
  if (!actionUrl) return false;
  try {
    const target = new URL(actionUrl, window.location.origin);
    return target.origin === window.location.origin &&
      /^\/dashboard\/my-orders\/[^/]+\/?$/.test(decodeURIComponent(target.pathname));
  } catch {
    return false;
  }
};

export const navigateFromNotification = (payload: { action_url?: string }) => {
  const action = actionForMessage(payload);
  if (action) window.location.assign(action);
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const authUserId = useSelector((state: RootState) => state.auth.user?.id);
  const userKey = isAuthenticated
    ? authUserId === undefined || authUserId === null ? "authenticated-customer" : String(authUserId)
    : "";
  const [preferences, setPreferences] = useState(() => getPreferences(userKey));
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => Boolean(userKey && localStorage.getItem(pushEnabledKey(userKey)) === "true"));
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const [firebaseError, setFirebaseError] = useState(false);
  const messagingRef = useRef<Messaging | null>(null);
  const subscriptionIdRef = useRef<string | number | null>(userKey ? localStorage.getItem(subscriptionKey(userKey)) : null);
  const previousUserKeyRef = useRef(userKey);
  const { data: firebaseResponse } = useGetFirebaseConfigQuery(undefined, { skip: !isAuthenticated || !notificationsEnabled });
  const [registerPushSubscription] = useRegisterPushSubscriptionMutation();
  const [removePushSubscription] = useRemovePushSubscriptionMutation();

  const updatePreference = useCallback((category: NotificationCategory, enabled: boolean) => {
    setPreferences((current) => {
      const next = { ...current, [category]: enabled };
      if (userKey) localStorage.setItem(preferenceKey(userKey), JSON.stringify(next));
      return next;
    });
  }, [userKey]);

  const enableNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    if (!(await isSupported())) {
      setPermission("unsupported");
      toast.error("Push notifications are not supported in this browser.");
      return;
    }
    try {
      const nextPermission = await Notification.requestPermission();
      setPermission(nextPermission);
      if (nextPermission !== "granted") {
        toast.error("Notifications are blocked. Enable them in your browser settings.");
        return;
      }
      localStorage.setItem(pushEnabledKey(userKey), "true");
      setNotificationsEnabled(true);
    } catch {
      setFirebaseError(true);
      toast.error("Unable to enable notifications right now.");
    }
  }, [isAuthenticated, userKey]);

  const disableNotifications = useCallback(async () => {
    if (userKey) localStorage.removeItem(pushEnabledKey(userKey));
    setNotificationsEnabled(false);
    if (subscriptionIdRef.current) {
      try {
        await removePushSubscription(subscriptionIdRef.current).unwrap();
      } catch {
        // The local opt-out remains effective even when the remote token is expired.
      }
      if (userKey) localStorage.removeItem(subscriptionKey(userKey));
      subscriptionIdRef.current = null;
    }
  }, [removePushSubscription, userKey]);

  useEffect(() => {
    const previousUserKey = previousUserKeyRef.current;
    if (previousUserKey && previousUserKey !== userKey) {
      localStorage.removeItem(preferenceKey(previousUserKey));
      localStorage.removeItem(pushEnabledKey(previousUserKey));
      localStorage.removeItem(subscriptionKey(previousUserKey));
    }
    localStorage.removeItem("customer-notification-preferences");
    localStorage.removeItem("customer-push-enabled");
    localStorage.removeItem("customer-push-subscription-id");
    previousUserKeyRef.current = userKey;
    setPreferences(getPreferences(userKey));
    setNotificationsEnabled(Boolean(userKey && localStorage.getItem(pushEnabledKey(userKey)) === "true"));
    subscriptionIdRef.current = userKey ? localStorage.getItem(subscriptionKey(userKey)) : null;
  }, [userKey]);

  useEffect(() => {
    if (!isAuthenticated || !notificationsEnabled || !firebaseResponse) return;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    const setup = async () => {
      try {
        const config = normalizeFirebaseConfig(firebaseResponse);
        if (!config) return;
        const supported = await isSupported();
        if (!supported || cancelled) return;
        const app = getApps().length ? getApps()[0] : initializeApp(config);
        const messaging = getMessaging(app);
        messagingRef.current = messaging;
        await navigator.serviceWorker.register("/sw.js");
        const registration = await navigator.serviceWorker.ready;
        registration.active?.postMessage({ type: "FIREBASE_CONFIG", config });
        const token = await getToken(messaging, { vapidKey: config.vapidKey ?? config.vapid_key, serviceWorkerRegistration: registration });
        if (!token || cancelled) return;
        const response = await registerPushSubscription({ provider: "firebase", token, device_id: getNotificationDeviceId(), platform: "web" }).unwrap();
        const id = response.data?.id;
        if (id !== undefined) {
          subscriptionIdRef.current = id;
          localStorage.setItem(subscriptionKey(userKey), String(id));
        }
        unsubscribe = onMessage(messaging, (message) => {
          const data = (message.data ?? {}) as { action_url?: string; category?: NotificationCategory; audience?: string; customer_id?: string | number; user_id?: string | number; recipient_id?: string | number; body?: string };
          const recipientId = data.customer_id ?? data.user_id ?? data.recipient_id;
          const belongsToCustomer = recipientId === undefined || String(recipientId) === userKey;
          const validCustomerOrder = data.audience !== "admin" &&
            belongsToCustomer &&
            data.category?.toLowerCase() === "order" &&
            !data.body?.includes("/admin") &&
            !data.body?.includes("Open in admin panel") &&
            isCustomerOrderAction(actionForMessage(data));
          if (!validCustomerOrder) return;
          // Push messages are triggers only. The customer list remains API-authoritative.
          dispatch(baseApi.util.invalidateTags(["Notifications"]));
          playCustomerNotificationSound();
          toast(message.notification?.title ?? "Order update", {
            description: message.notification?.body,
            action: actionForMessage(data)
              ? { label: "View", onClick: () => navigateFromNotification(data) }
              : undefined,
          });
        });
      } catch {
        if (!cancelled) setFirebaseError(true);
      }
    };
    void setup();
    return () => { cancelled = true; unsubscribe?.(); };
  }, [dispatch, firebaseResponse, isAuthenticated, notificationsEnabled, registerPushSubscription, userKey]);

  useEffect(() => {
    if (!isAuthenticated) {
      void disableNotifications();
      messagingRef.current = null;
    }
  }, [disableNotifications, isAuthenticated]);

  const value = useMemo(() => ({ preferences, updatePreference, notificationsEnabled, permission, enableNotifications, disableNotifications, firebaseError }), [disableNotifications, enableNotifications, firebaseError, notificationsEnabled, permission, preferences, updatePreference]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

