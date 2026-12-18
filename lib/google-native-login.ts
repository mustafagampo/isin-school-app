import { Platform } from "react-native";
import { getApiBaseUrl } from "@/constants/oauth";
import * as Auth from "@/lib/_core/auth";

// معرّف عميل الويب من مشروع Firebase (com-app-isinschoolapp). ليس سراً.
const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  "248033232952-7girdjh0f4b7brcd6v04qg8gsbai48pu.apps.googleusercontent.com";

export type NativeLoginResult = "success" | "cancelled" | "unavailable" | "failed";

// سبب آخر فشل (للعرض للمستخدم)
export let lastNativeLoginError = "";

let configured = false;

// دخول Google الأصلي: نافذة اختيار الحساب تظهر داخل التطبيق بدون متصفح.
// يرجّع "unavailable" عند أي مشكلة ليرجع التطبيق للطريقة القديمة.
export async function signInWithGoogleNative(): Promise<NativeLoginResult> {
  if (Platform.OS !== "android") return "unavailable";
  try {
    const { GoogleSignin, statusCodes } = await import("@react-native-google-signin/google-signin");
    if (!configured) {
      GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
      configured = true;
    }
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // تنظيف الجلسة السابقة حتى تظهر قائمة الحسابات دائماً (تبديل الحساب).
    try { await GoogleSignin.signOut(); } catch { /* لا مشكلة */ }

    let response;
    try {
      response = await GoogleSignin.signIn();
    } catch (error: any) {
      if (error?.code === statusCodes.SIGN_IN_CANCELLED) return "cancelled";
      throw error;
    }
    if (response.type !== "success") return "cancelled";
    const idToken = response.data.idToken;
    if (!idToken) throw new Error("لم يصل رمز Google");

    const baseUrl = getApiBaseUrl().replace(/\/$/, "");
    const res = await fetch(`${baseUrl}/api/auth/google-native`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    if (!res.ok) {
      let detail = "";
      try { detail = (await res.text()).slice(0, 120); } catch { /* تجاهل */ }
      throw new Error(`السيرفر رد ${res.status}${detail ? ` - ${detail}` : ""}`);
    }
    const data = (await res.json()) as { app_session_id?: string; user?: any };
    if (!data.app_session_id || !data.user) throw new Error("رد غير مكتمل من السيرفر");

    await Auth.setSessionToken(data.app_session_id);
    await Auth.setUserInfo({
      id: data.user.id,
      openId: data.user.openId,
      name: data.user.name ?? null,
      email: data.user.email ?? null,
      loginMethod: data.user.loginMethod ?? "google",
      lastSignedIn: new Date(data.user.lastSignedIn || Date.now()),
    });
    return "success";
  } catch (error) {
    console.warn("[GoogleNative] failed:", error);
    lastNativeLoginError = error instanceof Error ? error.message : String(error);
    return "failed";
  }
}
