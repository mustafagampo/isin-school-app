import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform, Share } from "react-native";

/** رابط تنزيل مباشر لآخر نسخة، يُحدَّث تلقائياً مع كل بناء على GitHub. */
export const DEFAULT_APK_URL = "https://github.com/mustafagampo/isin-school-app/releases/download/latest/isin-school.apk";

export type ShareApkResult = "shared" | "link-shared" | "cancelled";

const APK_CACHE_MAX_AGE_SECONDS = 48 * 60 * 60;
let pending: { url: string; promise: Promise<string | null> } | null = null;

function apkTarget() { return `${FileSystem.cacheDirectory ?? ""}isin-school.apk`; }

/** يجهّز ملف APK مسبقاً في الخلفية حتى تكون المشاركة لاحقاً فورية. */
export function prepareAppApk(url: string): Promise<string | null> {
  if (Platform.OS !== "android") return Promise.resolve(null);
  if (pending?.url === url) return pending.promise;
  const promise = (async () => {
    try {
      const target = apkTarget();
      const info = await FileSystem.getInfoAsync(target);
      const age = info.exists && info.modificationTime ? Date.now() / 1000 - info.modificationTime : Infinity;
      if (info.exists && info.size > 1_000_000 && age < APK_CACHE_MAX_AGE_SECONDS) return target;
      await FileSystem.deleteAsync(target, { idempotent: true });
      const download = await FileSystem.createDownloadResumable(url, target).downloadAsync();
      if (!download || download.status >= 400) throw new Error("download failed");
      return download.uri;
    } catch {
      pending = null;
      return null;
    }
  })();
  pending = { url, promise };
  return promise;
}

/**
 * يشارك ملف APK مباشرة (واتساب، بلوتوث، وغيرها). إن كان الملف مجهزاً تظهر قائمة المشاركة فوراً.
 * إن تعذّر التنزيل أو المشاركة كملف، يشارك رابط التنزيل نصاً بدلاً منه.
 */
export async function shareAppApk(url: string): Promise<ShareApkResult> {
  const message = `حمّل تطبيق مدرسة إيسن الابتدائية:\n${url}`;
  if (Platform.OS !== "android") {
    const result = await Share.share({ message });
    return result.action === Share.dismissedAction ? "cancelled" : "link-shared";
  }
  try {
    const uri = await prepareAppApk(url);
    if (!uri || !(await Sharing.isAvailableAsync())) throw new Error("not ready");
    await Sharing.shareAsync(uri, { mimeType: "application/vnd.android.package-archive", dialogTitle: "مشاركة تطبيق مدرسة إيسن", UTI: "public.item" });
    return "shared";
  } catch {
    const result = await Share.share({ message });
    return result.action === Share.dismissedAction ? "cancelled" : "link-shared";
  }
}
