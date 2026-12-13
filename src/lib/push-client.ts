import { offlineRegistrationRefused, registerOffline } from "./pwa";
import { getNotificationPreferences, subscribePush, unsubscribePush } from "./notifications.functions";

export function isIPhoneWithoutInstalledApp(): boolean {
  if (typeof navigator === "undefined") return false;
  const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return appleMobile && !installed;
}

export function pushPreviewRefused(): boolean {
  return typeof window === "undefined" || offlineRegistrationRefused();
}

export function pushBrowserSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
}

function applicationKey(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(normalized);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

export type EnablePushResult = "enabled" | "denied" | "unsupported" | "preview" | "ios-install" | "error";
export async function enablePushNotifications(userAgent: string): Promise<EnablePushResult> {
  if (pushPreviewRefused()) return "preview";
  if (isIPhoneWithoutInstalledApp()) return "ios-install";
  if (!pushBrowserSupported()) return "unsupported";
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  const registration = await registerOffline();
  if (!registration) return "preview";
  const preferences = await getNotificationPreferences();
  if (!preferences.vapidPublicKey) return "error";
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationKey(preferences.vapidPublicKey) as BufferSource });
  const key = subscription.toJSON();
  if (!key.keys?.["p256dh"] || !key.keys["auth"]) return "error";
  await subscribePush({ data: { endpoint: subscription.endpoint, p256dh: key.keys["p256dh"], auth: key.keys["auth"], userAgent: userAgent.slice(0, 500) } });
  return "enabled";
}

export async function disablePushOnThisDevice(): Promise<void> {
  if (!pushBrowserSupported()) return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  await unsubscribePush({ data: { endpoint } });
}

/** Offline progress wins over absence copy: close any already delivered away notices after syncing. */
export async function cancelAwayNotificationsAfterSync(): Promise<void> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  if (!registration || typeof registration.getNotifications !== "function") return;
  const notifications = await registration.getNotifications();
  for (const notification of notifications) {
    const data = notification.data as { kind?: string } | undefined;
    if (data?.kind?.startsWith("away_")) notification.close();
  }
}
