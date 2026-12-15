import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import { DEFAULT_INTERACTION_SETTINGS, InteractionSettings, normalizeInteractionSettings } from "@/lib/interaction-settings";

const STORAGE_KEY = "isin-interaction-settings";
const InteractionSettingsContext = createContext<{
  settings: InteractionSettings;
  hydrated: boolean;
  setSetting: <K extends keyof InteractionSettings>(key: K, value: InteractionSettings[K]) => void;
  playTabInteraction: () => void;
} | null>(null);

export function InteractionSettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState<InteractionSettings>(DEFAULT_INTERACTION_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const player = useAudioPlayer(require("../assets/sounds/tab-tap.wav"));

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setSettings(normalizeInteractionSettings(JSON.parse(saved)));
    }).catch(() => undefined).finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  const setSetting = useCallback(<K extends keyof InteractionSettings>(key: K, value: InteractionSettings[K]) => {
    setSettings((current) => {
      const next = { ...current, [key]: value };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const playTabInteraction = useCallback(() => {
    if (settings.clickSoundEnabled) {
      try { player.seekTo(0); player.play(); } catch { /* الصوت تفضيلي ولا يجب أن يعطل التنقل */ }
    }
    if (settings.hapticsEnabled && Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }, [player, settings.clickSoundEnabled, settings.hapticsEnabled]);

  const value = useMemo(() => ({ settings, hydrated, setSetting, playTabInteraction }), [hydrated, playTabInteraction, setSetting, settings]);
  return <InteractionSettingsContext.Provider value={value}>{children}</InteractionSettingsContext.Provider>;
}

export function useInteractionSettings() {
  const context = useContext(InteractionSettingsContext);
  if (!context) throw new Error("useInteractionSettings must be used inside InteractionSettingsProvider");
  return context;
}
