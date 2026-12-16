import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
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

export function ContentNotificationsProvider({ children }: PropsWithChildren) {
  const { content } = useAppContent();
  const { preferences } = useNotificationPreferences();
  const news = trpc.school.news.useQuery(undefined, { staleTime: 1000 * 60, refetchInterval: 1000 * 60 });
  const albums = trpc.school.albums.useQuery(undefined, { staleTime: 1000 * 60, refetchInterval: 1000 * 60 });
  const { mutate: syncContentNotifications } = trpc.school.syncContentNotifications.useMutation();
  const [readIds, setReadIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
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
    return [...(updateNotification ? [updateNotification] : []), ...buildContentNotifications(news.data ?? [], albums.data ?? [])].filter((item) => !dismissedIds.includes(item.id)).filter((item) => item.type === "update" ? preferences.update || Boolean(update?.required) : item.type === "news" ? preferences.news : preferences.gallery);
  }, [news.data, albums.data, dismissedIds, update, preferences]);

  useEffect(() => { Promise.all([AsyncStorage.getItem(STORAGE_KEY), AsyncStorage.getItem(DISMISSED_STORAGE_KEY)]).then(([read, dismissed]) => { setReadIds(read ? JSON.parse(read) : []); setDismissedIds(dismissed ? JSON.parse(dismissed) : []); }).catch(() => undefined).finally(() => setHydrated(true)); }, []);
  useEffect(() => { if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(readIds.slice(0, 100))).catch(() => undefined); }, [hydrated, readIds]);
  useEffect(() => { if (hydrated) AsyncStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(dismissedIds.slice(0, 100))).catch(() => undefined); }, [hydrated, dismissedIds]);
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
