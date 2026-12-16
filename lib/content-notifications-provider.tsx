import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { AppState, Platform } from "react-native";
import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { buildContentNotifications, buildUpdateNotification, type ContentNotification } from "@/lib/content-notifications";
import { useAppContent } from "@/lib/app-content-provider";
import { isVersionOlder } from "@/lib/app-update";
import { useNotificationPreferences } from "@/lib/notification-preferences";

export type AppUpdateInfo = { version: string; minimumVersion: string; title: string; message: string; releaseNotes: string; directUrl: string; storeUrl: string; required: boolean };
type NotificationContextValue = { notifications: ContentNotification[]; unreadCount: number; isRead: (id: string) => boolean; markRead: (id: string) => void; markAllRead: () => void; clearHistory: () => void; update: AppUpdateInfo | null; updateModalVisible: boolean; openUpdate: () => void; dismissUpdate: () => void };
const ContentNotificationContext = createContext<NotificationContextValue | null>(null);
const STORAGE_KEY = "isin-school-content-notification-read-ids";
const DISMISSED_STORAGE_KEY = "isin-school-content-notification-dismissed-ids";
const PUSH_STORAGE_KEY = "isin-school-received-push-notifications";

type StoredPush = { id: string; title: string; subtitle: string; route: string; imageUrl: string | null; at: number };

function toStoredPush(notification: Notifications.Notification): StoredPush | null {
  const content = notification.request.content;
  const body = (content.body ?? "").trim();
  if (!body) return null;
  const data = content.data as { url?: unknown; image?: unknown } | null | undefined;
  const url = typeof data?.url === "string" && data.url.startsWith("/") ? data.url : "/(tabs)";
  const at = typeof notification.date === "number" ? notification.date : Date.now();
  const when = new Intl.DateTimeFormat("ar-IQ", { dateStyle: "medium", timeStyle: "short" }).format(new Date(at));
  return { id: `push-${notification.request.identifier}`, title: body, subtitle: `إشعار من المدرسة · ${when}`, route: url, imageUrl: null, at };
}

export function ContentNotificationsProvider({ children }: PropsWithChildren) {
  const { content } = useAppContent();
  const { preferences } = useNotificationPreferences();
  const news = trpc.school.news.useQuery(undefined, { staleTime: 1000 * 60, refetchInterval: 1000 * 60 });
  const albums = trpc.school.albums.useQuery(undefined, { staleTime: 1000 * 60, refetchInterval: 1000 * 60 });
  const { mutate: syncContentNotifications } = trpc.school.syncContentNotifications.useMutation();
  const [readIds, setReadIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [pushItems, setPushItems] = useState<StoredPush[]>([]);
  const [deferredUpdateVersion, setDeferredUpdateVersion] = useState("");
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const installedVersion = Constants.nativeAppVersion ?? Constants.expoConfig?.version ?? "0.0.0";
  const latestVersion = content.latestAppVersion?.trim() || content.minimumAppVersion.trim();
  const update = useMemo<AppUpdateInfo | null>(() => {
    if (content.updateEnabled === "false" || !latestVersion || !isVersionOlder(installedVersion, latestVersion)) return null;
    const directUrl = content.directDownloadUpdateUrl.trim();
    const storeUrl = content.googlePlayUpdateUrl.trim();
    if (!directUrl && !storeUrl) return null;
    return { version: latestVersion, minimumVersion: content.minimumAppVersion.trim(), title: content.updateTitle, message: content.updateMessage, releaseNotes: content.updateReleaseNotes, directUrl, storeUrl, required: isVersionOlder(installedVersion, content.minimumAppVersion.trim()) };
  }, [content, installedVersion, latestVersion]);
  const notifications = useMemo(() => {
    const updateNotification = buildUpdateNotification(update);
    const pushNotifications = [...pushItems].sort((a, b) => b.at - a.at).map<ContentNotification>((item) => ({ id: item.id, type: "push", title: item.title, subtitle: item.subtitle, route: item.route, imageUrl: item.imageUrl }));
    return [...(updateNotification ? [updateNotification] : []), ...pushNotifications, ...buildContentNotifications(news.data ?? [], albums.data ?? [])].filter((item) => !dismissedIds.includes(item.id)).filter((item) => item.type === "update" ? preferences.update || Boolean(update?.required) : item.type === "gallery" ? preferences.gallery : preferences.news);
  }, [news.data, albums.data, dismissedIds, update, preferences, pushItems]);

  useEffect(() => { Promise.all([AsyncStorage.getItem(STORAGE_KEY), AsyncStorage.getItem(DISMISSED_STORAGE_KEY), AsyncStorage.getItem(PUSH_STORAGE_KEY)]).then(([read, dismissed, pushes]) => { setReadIds(read ? JSON.parse(read) : []); setDismissedIds(dismissed ? JSON.parse(dismissed) : []); setPushItems(pushes ? JSON.parse(pushes) : []); }).catch(() => undefined).finally(() => setHydrated(true)); }, []);
  useEffect(() => { if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(readIds.slice(0, 100))).catch(() => undefined); }, [hydrated, readIds]);
  useEffect(() => { if (hydrated) AsyncStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(dismissedIds.slice(0, 100))).catch(() => undefined); }, [hydrated, dismissedIds]);
  useEffect(() => { if (hydrated) AsyncStorage.setItem(PUSH_STORAGE_KEY, JSON.stringify(pushItems.slice(0, 60))).catch(() => undefined); }, [hydrated, pushItems]);
  useEffect(() => {
    if (!hydrated || Platform.OS === "web") return;
    const addPush = (notification: Notifications.Notification) => {
      const item = toStoredPush(notification);
      if (item) setPushItems((current) => current.some((existing) => existing.id === item.id) ? current : [item, ...current].slice(0, 60));
    };
    // إشعارات وصلت والتطبيق مغلق وما زالت في شريط الإشعارات.
    const importPresented = () => { Notifications.getPresentedNotificationsAsync().then((list) => list.forEach(addPush)).catch(() => undefined); };
    importPresented();
    const received = Notifications.addNotificationReceivedListener(addPush);
    const response = Notifications.addNotificationResponseReceivedListener((result) => addPush(result.notification));
    const appState = AppState.addEventListener("change", (state) => { if (state === "active") importPresented(); });
    return () => { received.remove(); response.remove(); appState.remove(); };
  }, [hydrated]);
  useEffect(() => { if (hydrated && update && (update.required || deferredUpdateVersion !== update.version)) setUpdateModalVisible(true); }, [hydrated, update, deferredUpdateVersion]);
  useEffect(() => {
    const sync = () => syncContentNotifications(undefined, { onError: () => undefined });
    sync();
    const timer = setInterval(sync, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [syncContentNotifications]);
  const markRead = (id: string) => setReadIds((current) => current.includes(id) ? current : [id, ...current]);
  const markAllRead = () => setReadIds((current) => Array.from(new Set([...notifications.map((item) => item.id), ...current])));
  const clearHistory = () => setDismissedIds((current) => Array.from(new Set([...notifications.map((item) => item.id), ...current])));
  const isRead = (id: string) => readIds.includes(id);
  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;
  const openUpdate = () => setUpdateModalVisible(true);
  const dismissUpdate = () => { if (!update?.required) { setUpdateModalVisible(false); if (update) setDeferredUpdateVersion(update.version); } };
  return <ContentNotificationContext.Provider value={{ notifications, unreadCount, isRead, markRead, markAllRead, clearHistory, update, updateModalVisible, openUpdate, dismissUpdate }}>{children}</ContentNotificationContext.Provider>;
}

export function useContentNotifications() {
  const value = useContext(ContentNotificationContext);
  if (!value) throw new Error("useContentNotifications must be used within ContentNotificationsProvider");
  return value;
}
