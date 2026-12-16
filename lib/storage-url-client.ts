import { getApiBaseUrl } from "@/constants/oauth";
import { normalizeStorageUrl } from "@/lib/storage-url";

/** يصحّح روابط صور التخزين حتى تفتح من عنوان الخادم العام. */
export function appStorageUrl(url: string): string {
  return normalizeStorageUrl(url, getApiBaseUrl());
}
