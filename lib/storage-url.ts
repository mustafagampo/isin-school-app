/**
 * الخادم يبني رابط الصورة من اسم المضيف الداخلي للطلب (مثل ...run.app) فلا تفتح الصورة.
 * هذه الدالة تُبقي مسار التخزين وتستبدل المضيف بعنوان الخادم العام للتطبيق.
 */
export function normalizeStorageUrl(url: string, apiBase: string): string {
  const value = url.trim();
  const base = apiBase.trim().replace(/\/+$/, "");
  if (!value || !base) return value;
  try {
    const parsed = new URL(value, `${base}/`);
    if (parsed.pathname.startsWith("/manus-storage/")) return `${base}${parsed.pathname}${parsed.search}`;
  } catch {
    /* رابط غير صالح: يُترك كما هو */
  }
  return value;
}
