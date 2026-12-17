/* Firebase Messaging service worker. The backend supplies only public web config. */
importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js");

let messaging;
const CONFIG_DB = "verin-notification-config";
const CONFIG_STORE = "firebase";

const openConfigDb = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(CONFIG_DB, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(CONFIG_STORE);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const saveConfig = async (config) => {
  const db = await openConfigDb();
  await new Promise((resolve, reject) => {
    const request = db.transaction(CONFIG_STORE, "readwrite").objectStore(CONFIG_STORE).put(config, "config");
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
  });
  db.close();
};

const readConfig = async () => {
  const db = await openConfigDb();
  const config = await new Promise((resolve, reject) => {
    const request = db.transaction(CONFIG_STORE, "readonly").objectStore(CONFIG_STORE).get("config");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return config;
};

const initializeMessaging = (config) => {
  if (!config || messaging) return;
  firebase.initializeApp(config);
  messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const notification = payload.notification || {};
    const data = payload.data || {};
    const actionUrl = data.action_url || "";
    const isCustomerOrder = data.audience !== "admin" &&
      data.category?.toLowerCase() === "order" &&
      /^\/dashboard\/my-orders\/[^/]+\/?$/.test(new URL(actionUrl, self.location.origin).pathname) &&
      !/\/admin\b|open in admin panel|fraud review|required|inventory reservation/i.test(`${actionUrl} ${notification.body || ""}`);
    if (!isCustomerOrder) return;
    self.registration.showNotification(notification.title || "New notification", {
      body: notification.body || "You have a new notification.",
      icon: "/favicon.svg",
      badge: "/favicon.svg",
      vibrate: [80, 40, 120],
      silent: false,
      renotify: true,
      data,
    });
  });
};

self.addEventListener("activate", (event) => {
  event.waitUntil(readConfig().then(initializeMessaging).catch(() => undefined));
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "FIREBASE_CONFIG") return;
  event.waitUntil(saveConfig(event.data.config).then(() => initializeMessaging(event.data.config)).catch(() => undefined));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = data.action_url && !data.action_url.includes("/admin")
    ? data.action_url
    : "/";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
    const existing = windows.find((client) => "focus" in client);
    if (existing) return existing.focus().then(() => existing.navigate(target));
    return clients.openWindow(target);
  }));
});
