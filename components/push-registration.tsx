import { useCallback, useEffect } from "react";
import { AppState, Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { trpc } from "@/lib/trpc";
import { explainPushError, setPushStatus } from "@/lib/push-status";

export function PushRegistration() {
  const { mutateAsync } = trpc.school.registerPushToken.useMutation();

  const run = useCallback(async () => {
    if (Platform.OS === "web") return;
    setPushStatus({ state: "working", reason: "" });
    try {
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("school-news", { name: "إشعارات مدرسة إيسن", importance: Notifications.AndroidImportance.HIGH, sound: "school_notification.wav", vibrationPattern: [0, 180, 110, 180], lightColor: "#F2C94C" });
      }
      const current = await Notifications.getPermissionsAsync();
      const permission = current.status === "granted" ? current : await Notifications.requestPermissionsAsync();
      if (permission.status !== "granted") {
        setPushStatus({ state: "error", reason: "إذن الإشعارات غير مفعّل على هذا الهاتف." });
        return;
      }
      const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
      const token = (await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined)).data;
      if (!token) throw new Error("لم يصدر رمز إشعار.");
      await mutateAsync({ expoPushToken: token, platform: Platform.OS as "android" | "ios" });
      setPushStatus({ state: "ok", reason: "", token });
    } catch (error) {
      setPushStatus({ state: "error", reason: explainPushError(error) });
    }
  }, [mutateAsync]);

  useEffect(() => {
    void run();
    // نعيد المحاولة كلما رجع المستخدم للتطبيق حتى لا يضيع التسجيل بسبب انقطاع مؤقت.
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") void run(); });
    return () => subscription.remove();
  }, [run]);

  return null;
}
