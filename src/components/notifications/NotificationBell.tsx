import { Bell, Check, Loader2, Settings2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import {
  getUnreadCount,
  normalizeNotifications,
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/api/notifications.api";
import { navigateFromNotification } from "./NotificationProvider";
import { useNotifications } from "./useNotifications";
import type { CustomerNotification } from "@/types/notification.types";

const relativeTime = (date: string) => {
  const seconds = Math.round((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
};

const NotificationBell = () => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const authUserId = useSelector((state: RootState) => state.auth.user?.id);
  // The profile can briefly be authenticated before its id is hydrated. Do
  // not skip the customer endpoints in that window; this key is cache-only
  // and is never sent to the API.
  const userKey = isAuthenticated
    ? authUserId === undefined || authUserId === null ? "authenticated-customer" : String(authUserId)
    : "";
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<CustomerNotification[]>([]);
  const [online, setOnline] = useState(() => navigator.onLine);
  const { preferences, updatePreference, notificationsEnabled, permission, enableNotifications, disableNotifications, firebaseError } = useNotifications();
  const { data: countData } = useGetUnreadNotificationCountQuery(userKey, { skip: !isAuthenticated || !userKey, pollingInterval: 120000, refetchOnFocus: true, refetchOnReconnect: true, refetchOnMountOrArgChange: true });
  const { data, error: notificationsError, isLoading, isFetching, isError, refetch } = useGetNotificationsQuery({ page, userKey }, { skip: !isAuthenticated || !userKey, refetchOnFocus: true, refetchOnReconnect: true, refetchOnMountOrArgChange: true });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead, { isLoading: markingAll }] = useMarkAllNotificationsReadMutation();
  const notifications = useMemo(() => normalizeNotifications(data), [data]);
  const visibleNotifications = useMemo(
    () => notifications.filter((notification) => {
      const actionUrl = notification.action_url ?? "";
      let pathname: string;
      try {
        const target = new URL(actionUrl, window.location.origin);
        if (target.origin !== window.location.origin) return false;
        pathname = decodeURIComponent(target.pathname);
      } catch {
        return false;
      }
      return notification.title !== "System notification" &&
        notification.category?.toLowerCase() === "order" &&
        /^\/dashboard\/my-orders\/[^/]+\/?$/.test(pathname) &&
        !/\/admin\b|open in admin panel/i.test(`${actionUrl} ${notification.body}`);
    }),
    [notifications],
  );
  const lastPage = data?.data && !Array.isArray(data.data) ? data.data.last_page : data?.meta?.last_page;
  const unreadCount = getUnreadCount(countData);

  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [userKey]);
  const errorStatus = typeof notificationsError === "object" && notificationsError !== null && "status" in notificationsError
    ? notificationsError.status
    : undefined;
  const errorMessage = errorStatus === 401
    ? "Your session has expired. Please sign in again."
    : errorStatus === 403 || errorStatus === 404
      ? `Notifications are currently unavailable (HTTP ${errorStatus}).`
      : "Unable to load customer notifications. Check your connection and try again.";

  useEffect(() => {
    if (errorStatus === 403) setItems([]);
  }, [errorStatus]);

  useEffect(() => {
    if (!import.meta.env.DEV || !isAuthenticated) return;
    console.info("[customer-notifications] render", {
      authenticated: isAuthenticated,
      userKey,
      loading: isLoading,
      fetching: isFetching,
      requestError: notificationsError,
      backendRecordCount: notifications.length,
      visibleOrderCount: visibleNotifications.length,
      unreadCount,
    });
  }, [isAuthenticated, isFetching, isLoading, notifications.length, notificationsError, unreadCount, userKey, visibleNotifications.length]);

  useEffect(() => {
    const onlineChange = () => setOnline(navigator.onLine);
    window.addEventListener("online", onlineChange);
    window.addEventListener("offline", onlineChange);
    return () => { window.removeEventListener("online", onlineChange); window.removeEventListener("offline", onlineChange); };
  }, []);

  useEffect(() => {
    if (open && page === 1) setItems([]);
  }, [open, page]);
  useEffect(() => {
    if (!open) return;
    setItems((current) => page === 1 ? visibleNotifications : [...current, ...visibleNotifications.filter((n) => !current.some((existing) => existing.id === n.id))]);
  }, [open, page, visibleNotifications]);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  if (!isAuthenticated) return null;
  const markOne = async (notification: CustomerNotification) => {
    if (!notification.read_at) {
      try {
        await markRead(notification.id).unwrap();
      } catch (error) {
        // Do not update local read state or expose authorization details on 403/404.
        const status = typeof error === "object" && error !== null && "status" in error ? error.status : undefined;
        if (status === 404) {
          setItems((current) => current.filter((item) => item.id !== notification.id));
          void refetch();
        }
      }
    }
    if (notification.action_url && !notification.action_url.includes("/admin")) {
      navigateFromNotification({ action_url: notification.action_url });
    }
  };

  const markAll = async () => {
    try {
      await markAllRead().unwrap();
      } catch (error) {
        const status = typeof error === "object" && error !== null && "status" in error ? error.status : undefined;
        if (status === 403) setItems([]);
        // Clear unauthorized state without exposing backend details.
    }
  };

  return <div className="relative" ref={menuRef}>
    <button type="button" aria-label="Notifications" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="group relative flex size-8.25 items-center justify-center rounded-full border border-button-primary bg-button-primary text-button-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary sm:size-8.5 md:size-9">
      <Bell className="size-4" strokeWidth={1.8} />
      {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex min-w-4 size-4 items-center justify-center rounded-full bg-primary px-0.5 text-[9px] font-semibold text-primary-foreground">{unreadCount > 99 ? "99+" : unreadCount}</span>}
    </button>
    {open && <div className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xl">
      <div className="flex items-center justify-between border-b border-border px-4 py-3"><div><h2 className="text-sm font-bold">Notifications</h2><p className="text-[11px] text-muted-foreground">Stay up to date with your account</p></div><button type="button" onClick={() => void markAll()} disabled={!unreadCount || markingAll} className="text-xs font-semibold text-primary disabled:opacity-50">{markingAll ? "Updating..." : "Mark all read"}</button></div>
      <div className="max-h-[min(28rem,70vh)] overflow-y-auto">
        {!online && <div className="m-3 rounded-lg bg-muted p-3 text-xs text-muted-foreground">You are offline. Notifications will refresh when you reconnect.</div>}
        {permission === "denied" && <div className="m-3 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">Browser notifications are blocked. Enable them in browser settings.</div>}
        {permission === "unsupported" && <div className="m-3 rounded-lg bg-muted p-3 text-xs text-muted-foreground">Push notifications are not supported in this browser.</div>}
        {firebaseError && <div className="m-3 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">Push setup failed. You can retry from the notification settings.</div>}
        {isError ? <div className="flex flex-col items-center gap-3 p-6 text-center text-xs text-muted-foreground"><span>{errorMessage}</span><button type="button" onClick={() => void refetch()} disabled={isFetching} className="rounded-md border border-border px-3 py-1.5 font-semibold text-foreground disabled:opacity-50">{isFetching ? "Retrying..." : "Retry"}</button></div> : isLoading && page === 1 ? <div className="flex justify-center p-8"><Loader2 className="size-5 animate-spin" /></div> : items.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No notifications yet.</div> : <>{items.map((notification) => <button key={notification.id} type="button" onClick={() => void markOne(notification)} className={`flex w-full gap-3 border-b border-border/60 px-4 py-3 text-left transition-colors hover:bg-muted/60 ${notification.read_at ? "bg-card" : "bg-primary/5"}`}><span className={`mt-1 size-2 shrink-0 rounded-full ${notification.read_at ? "bg-transparent" : "bg-primary"}`} /><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><strong className="truncate text-sm">{notification.title}</strong><time className="shrink-0 text-[10px] text-muted-foreground">{relativeTime(notification.created_at)}</time></span><span className="mt-1 block text-xs text-muted-foreground">{notification.body}</span></span>{notification.read_at && <Check className="mt-1 size-3.5 text-muted-foreground" />}</button>)}{lastPage && page < lastPage && <button type="button" disabled={isFetching} onClick={() => setPage((value) => value + 1)} className="flex w-full items-center justify-center gap-2 p-3 text-xs font-semibold text-primary">{isFetching && <Loader2 className="size-3 animate-spin" />}Load more</button>}</>}
      </div>
      <div className="border-t border-border bg-muted/20 px-4 py-3"><div className="mb-2 flex items-center gap-2 text-xs font-semibold"><Settings2 className="size-3.5" /> Notification preferences</div><div className="grid grid-cols-3 gap-2 text-[10px]"><label className="flex items-center gap-1"><input type="checkbox" checked={preferences.order} onChange={(event) => updatePreference("order", event.target.checked)} /> Orders</label><label className="flex items-center gap-1"><input type="checkbox" checked={preferences.promotion} onChange={(event) => updatePreference("promotion", event.target.checked)} /> Offers</label><label className="flex items-center gap-1"><input type="checkbox" checked={preferences.inventory} onChange={(event) => updatePreference("inventory", event.target.checked)} /> Stock</label></div><button type="button" onClick={() => notificationsEnabled ? void disableNotifications() : void enableNotifications()} className="mt-2 text-[11px] font-semibold text-primary">{notificationsEnabled ? "Disable browser notifications" : "Enable browser notifications"}</button></div>
    </div>}
  </div>;
};

export default NotificationBell;
