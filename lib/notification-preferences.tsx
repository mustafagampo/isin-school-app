import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type NotificationPreferences = { news: boolean; gallery: boolean; update: boolean };

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = { news: true, gallery: true, update: true };
const STORAGE_KEY = "isin-notification-preferences";

type ContextValue = { preferences: NotificationPreferences; setPreference: (key: keyof NotificationPreferences, value: boolean) => void };
const NotificationPreferencesContext = createContext<ContextValue>({ preferences: DEFAULT_NOTIFICATION_PREFERENCES, setPreference: () => undefined });

export function normalizeNotificationPreferences(value: unknown): NotificationPreferences {
  const candidate = (value && typeof value === "object" ? value : {}) as Partial<NotificationPreferences>;
  return {
    news: typeof candidate.news === "boolean" ? candidate.news : true,
    gallery: typeof candidate.gallery === "boolean" ? candidate.gallery : true,
    update: typeof candidate.update === "boolean" ? candidate.update : true,
  };
}

export function NotificationPreferencesProvider({ children }: PropsWithChildren) {
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_NOTIFICATION_PREFERENCES);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => { if (saved) setPreferences(normalizeNotificationPreferences(JSON.parse(saved))); }).catch(() => undefined);
  }, []);

  const setPreference = useCallback((key: keyof NotificationPreferences, value: boolean) => {
    setPreferences((current) => {
      const next = { ...current, [key]: value };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ preferences, setPreference }), [preferences, setPreference]);
  return <NotificationPreferencesContext.Provider value={value}>{children}</NotificationPreferencesContext.Provider>;
}

export function useNotificationPreferences() {
  return useContext(NotificationPreferencesContext);
}
