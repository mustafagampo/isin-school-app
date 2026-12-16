import { useEffect, useState } from "react";

export type PushStatus = { state: "idle" | "working" | "ok" | "error"; reason: string; token?: string };

let current: PushStatus = { state: "idle", reason: "" };
const listeners = new Set<(status: PushStatus) => void>();

export function setPushStatus(next: PushStatus) {
  current = next;
  listeners.forEach((listener) => listener(next));
}

export function usePushStatus() {
  const [status, setStatus] = useState(current);
  useEffect(() => {
    listeners.add(setStatus);
    setStatus(current);
    return () => { listeners.delete(setStatus); };
  }, []);
  return status;
}

/** يحوّل خطأ تقني إلى سبب مفهوم. */
export function explainPushError(error: unknown) {
  const text = error instanceof Error ? error.message : String(error ?? "");
  if (/projectId|project id/i.test(text)) return "معرّف مشروع Expo غير مضبوط في النسخة.";
  if (/FirebaseApp|google-services|FCM|fcm|default FirebaseApp/i.test(text)) return "ملف Firebase غير مضاف للنسخة.";
  if (/network|timeout|ENOTFOUND|Failed to fetch/i.test(text)) return "تعذر الاتصال بالإنترنت.";
  return text.slice(0, 140) || "سبب غير معروف.";
}
