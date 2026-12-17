/* Firebase Messaging service worker. The backend supplies only public web config. */
importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js");

let messaging;
self.addEventListener("message", (event) => {
  if (event.data?.type !== "FIREBASE_CONFIG" || messaging) return;
  firebase.initializeApp(event.data.config);
  messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const notification = payload.notification || {};
    const data = payload.data || {};
    self.registration.showNotification(notification.title || "New notification", {
      body: notification.body || "You have a new notification.",
      icon: "/favicon.svg",
      data,
    });
  });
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
