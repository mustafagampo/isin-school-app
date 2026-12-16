import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform, Share } from "react-native";

/** رابط تنزيل مباشر لآخر نسخة، يُحدَّث تلقائياً مع كل بناء على GitHub. */
export const DEFAULT_APK_URL = "https://github.com/mustafagampo/isin-school-app/releases/download/latest/isin-school.apk";

export type ShareApkResult = "shared" | "link-shared" | "cancelled";

/**
 * ينزّل ملف APK إلى ذاكرة الجهاز المؤقتة ثم يفتح قائمة المشاركة (واتساب، بلوتوث، وغيرها).
 * إن تعذّر التنزيل أو المشاركة كملف، يشارك رابط التنزيل نصاً بدلاً منه.
 */
export async function shareAppApk(url: string, onProgress?: (fraction: number) => void): Promise<ShareApkResult> {
  const message = `حمّل تطبيق مدرسة إيسن الابتدائية:\n${url}`;
  if (Platform.OS !== "android") {
    const result = await Share.share({ message });
    return result.action === Share.dismissedAction ? "cancelled" : "link-shared";
  }
  try {
    const target = `${FileSystem.cacheDirectory ?? ""}isin-school.apk`;
    await FileSystem.deleteAsync(target, { idempotent: true });
    const task = FileSystem.createDownloadResumable(url, target, {}, (progress) => {
      if (progress.totalBytesExpectedToWrite > 0) onProgress?.(progress.totalBytesWritten / progress.totalBytesExpectedToWrite);
    });
    const download = await task.downloadAsync();
    if (!download || download.status >= 400) throw new Error("download failed");
    if (!(await Sharing.isAvailableAsync())) throw new Error("sharing unavailable");
    await Sharing.shareAsync(download.uri, { mimeType: "application/vnd.android.package-archive", dialogTitle: "مشاركة تطبيق مدرسة إيسن", UTI: "public.item" });
    return "shared";
  } catch {
    const result = await Share.share({ message });
    return result.action === Share.dismissedAction ? "cancelled" : "link-shared";
  }
}
