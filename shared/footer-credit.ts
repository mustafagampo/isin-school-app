/**
 * توقيع التطوير أسفل صفحة «المزيد».
 * يُحفظ داخل الحقل النصي الموجود moreFooterCredit حتى يعمل مع الخادم الحالي دون أي تعديل عليه:
 * - نص عادي = توقيع ظاهر برابط واتساب المطوّر الافتراضي (توافق مع القيم القديمة).
 * - JSON يبدأ بـ {"credit": ...} = نص ورابط وإخفاء مخصصة من لوحة التحكم.
 */
export const DEFAULT_CREDIT_URL = "https://wa.me/9647817207894";
export const DEFAULT_CREDIT_TEXT = "صمم بواسطة سومر تك";

export type FooterCredit = { text: string; url: string; visible: boolean };

const SAFE_URL = /^(https?:\/\/|tel:|mailto:)/i;

export function isSafeCreditUrl(url: string): boolean {
  return SAFE_URL.test(url.trim());
}

export function parseFooterCredit(raw: string | undefined | null): FooterCredit {
  const value = (raw ?? "").trim();
  if (value.startsWith("{")) {
    try {
      const parsed = JSON.parse(value) as { credit?: { text?: unknown; url?: unknown; visible?: unknown } };
      const credit = parsed.credit;
      if (credit && typeof credit === "object") {
        const url = typeof credit.url === "string" ? credit.url.trim() : DEFAULT_CREDIT_URL;
        return {
          text: typeof credit.text === "string" && credit.text.trim() ? credit.text.trim() : DEFAULT_CREDIT_TEXT,
          url: url === "" || isSafeCreditUrl(url) ? url : "",
          visible: credit.visible !== false,
        };
      }
    } catch {
      /* نص عادي */
    }
  }
  return { text: value || DEFAULT_CREDIT_TEXT, url: DEFAULT_CREDIT_URL, visible: true };
}

export function serializeFooterCredit(credit: FooterCredit): string {
  const text = credit.text.trim() || DEFAULT_CREDIT_TEXT;
  const url = credit.url.trim();
  if (credit.visible && url === DEFAULT_CREDIT_URL) return text;
  return JSON.stringify({ credit: { text, url, visible: credit.visible } });
}
