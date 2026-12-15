export type SupportForm = {
  subject: string;
  email: string;
  phone: string;
  message: string;
};

export const INITIAL_SUPPORT_FORM: SupportForm = { subject: "", email: "", phone: "", message: "" };

export function validateSupport(form: SupportForm) {
  if (form.subject.trim().length < 3) return "يرجى كتابة موضوع واضح للرسالة.";
  if (!/^0?7\d{9,10}$/.test(form.phone.replace(/[\s-]/g, ""))) return "يرجى إدخال رقم هاتف عراقي صحيح.";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "يرجى التحقق من البريد الإلكتروني أو تركه فارغًا.";
  if (form.message.trim().length < 10) return "يرجى كتابة تفاصيل الرسالة أو الشكوى بوضوح.";
  return null;
}
