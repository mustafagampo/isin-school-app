import { describe, expect, it } from "vitest";
import { INITIAL_SUPPORT_FORM, validateSupport } from "../lib/support";

describe("نموذج الدعم الفني", () => {
  it("يرفض النموذج غير المكتمل", () => { expect(validateSupport(INITIAL_SUPPORT_FORM)).toContain("موضوع"); });
  it("يقبل رسالة الدعم المكتملة", () => { expect(validateSupport({ subject: "استفسار عن القبول", email: "", phone: "07801234567", message: "أرغب بمعرفة خطوات التقديم للعام الدراسي القادم." })).toBeNull(); });
  it("يرفض البريد غير الصحيح عند إدخاله", () => { expect(validateSupport({ subject: "مساعدة", email: "عنوان خاطئ", phone: "07801234567", message: "أحتاج مساعدة في إكمال خطوات التسجيل الإلكتروني." })).toContain("البريد"); });
});
