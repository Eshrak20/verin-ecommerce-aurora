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
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import {
  normalizeFirebaseConfig,
  useGetFirebaseConfigQuery,
  useRegisterPushSubscriptionMutation,
  useRemovePushSubscriptionMutation,
} from "@/redux/api/notifications.api";
import { getNotificationDeviceId } from "@/lib/notification-device";
import type { NotificationCategory } from "@/types/notification.types";

const PREFERENCES_KEY = "customer-notification-preferences";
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

const getPreferences = (): NotificationPreferences => {
  try {
    return { ...defaultPreferences, ...JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? "{}") };
  } catch {
    return defaultPreferences;
  }
};

const actionForMessage = (payload: { action_url?: string }) => {
  return payload.action_url && !payload.action_url.includes("/admin")
    ? payload.action_url
    : undefined;
};

export const navigateFromNotification = (payload: { action_url?: string }) => {
  const action = actionForMessage(payload);
  if (action) window.location.assign(action);
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [preferences, setPreferences] = useState(getPreferences);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem("customer-push-enabled") === "true");
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const [firebaseError, setFirebaseError] = useState(false);
  const messagingRef = useRef<Messaging | null>(null);
  const subscriptionIdRef = useRef<string | number | null>(localStorage.getItem("customer-push-subscription-id"));
  const { data: firebaseResponse } = useGetFirebaseConfigQuery(undefined, { skip: !isAuthenticated || !notificationsEnabled });
  const [registerPushSubscription] = useRegisterPushSubscriptionMutation();
  const [removePushSubscription] = useRemovePushSubscriptionMutation();

  const updatePreference = useCallback((category: NotificationCategory, enabled: boolean) => {
    setPreferences((current) => {
      const next = { ...current, [category]: enabled };
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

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
      localStorage.setItem("customer-push-enabled", "true");
      setNotificationsEnabled(true);
    } catch {
      setFirebaseError(true);
      toast.error("Unable to enable notifications right now.");
    }
  }, [isAuthenticated]);

  const disableNotifications = useCallback(async () => {
    localStorage.removeItem("customer-push-enabled");
    setNotificationsEnabled(false);
    if (subscriptionIdRef.current) {
      try {
        await removePushSubscription(subscriptionIdRef.current).unwrap();
      } catch {
        // The local opt-out remains effective even when the remote token is expired.
      }
      localStorage.removeItem("customer-push-subscription-id");
      subscriptionIdRef.current = null;
    }
  }, [removePushSubscription]);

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
          localStorage.setItem("customer-push-subscription-id", String(id));
        }
        unsubscribe = onMessage(messaging, (message) => {
          const data = (message.data ?? {}) as { action_url?: string; category?: NotificationCategory };
          const category = data.category ?? "system";
          if (!preferences[category]) return;
          const title = message.notification?.title ?? "New notification";
          toast(title, { description: message.notification?.body, action: actionForMessage(data) ? { label: "View", onClick: () => navigateFromNotification(data) } : undefined });
        });
      } catch {
        if (!cancelled) setFirebaseError(true);
      }
    };
    void setup();
    return () => { cancelled = true; unsubscribe?.(); };
  }, [firebaseResponse, isAuthenticated, notificationsEnabled, preferences, registerPushSubscription]);

  useEffect(() => {
    if (!isAuthenticated) {
      void disableNotifications();
      messagingRef.current = null;
    }
  }, [disableNotifications, isAuthenticated]);

  const value = useMemo(() => ({ preferences, updatePreference, notificationsEnabled, permission, enableNotifications, disableNotifications, firebaseError }), [disableNotifications, enableNotifications, firebaseError, notificationsEnabled, permission, preferences, updatePreference]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

