import { useEffect } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { trpc } from "@/lib/trpc";

export function PushRegistration() {
  const register = trpc.school.registerPushToken.useMutation();
  useEffect(() => { if (Platform.OS === "web") return; void (async () => { try { if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("school-news", { name: "إشعارات مدرسة إيسن", importance: Notifications.AndroidImportance.HIGH, sound: "school_notification.wav", vibrationPattern: [0, 180, 110, 180], lightColor: "#F2C94C" }); const current = await Notifications.getPermissionsAsync(); const permission = current.status === "granted" ? current : await Notifications.requestPermissionsAsync(); if (permission.status !== "granted") return; const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId; const token = (await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined)).data; if (token) register.mutate({ expoPushToken: token, platform: Platform.OS as "android" | "ios" }); } catch { /* لا يوقف التطبيق إذا كانت بيئة المعاينة لا تدعم رموز الإشعارات */ } })(); }, [register]);
  return null;
}
