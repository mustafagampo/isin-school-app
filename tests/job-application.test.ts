import { describe, expect, it } from "vitest";
import { DEFAULT_APP_CONTENT } from "../shared/app-content";
import { validateJobApplication } from "../lib/transport-forms";

const validApplication = {
  fullName: "أحمد علي حسن",
  birthDate: "1995-08-20",
  phone: "07801234567",
  maritalStatus: "أعزب / عزباء",
  specialization: "معلم صفوف أولى",
  address: "بغداد، الكرادة",
  experience: "",
};

describe("نموذج طلبات التوظيف", () => {
  it("يقبل البيانات الأساسية بالصيغة المطلوبة دون صورة شخصية", () => {
    expect(validateJobApplication(validApplication, null)).toBeNull();
  });

  it("يرفض تاريخ الميلاد غير المنسق ورقم الهاتف غير الصحيح", () => {
    expect(validateJobApplication({ ...validApplication, birthDate: "20/08/1995" }, null)).toContain("سنة-شهر-يوم");
    expect(validateJobApplication({ ...validApplication, phone: "123" }, null)).toContain("رقم هاتف عراقي");
  });

  it("يوفر إعداد التشغيل ورسالة الإيقاف افتراضيًا", () => {
    expect(DEFAULT_APP_CONTENT.jobsStatus).toBe("open");
    expect(DEFAULT_APP_CONTENT.jobsClosedMessage.length).toBeGreaterThan(10);
    expect(DEFAULT_APP_CONTENT.jobsSubmitLabel.length).toBeGreaterThan(5);
  });
});
