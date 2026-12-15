import { describe, expect, it } from "vitest";
import { validateStudentTransfer } from "../lib/student-transfer";

const completeForm = { studentName: "تلميذ اختبار كامل", phone: "07801234567", nextClass: "الصف الرابع الابتدائي", targetSchool: "مدرسة الاختبار الابتدائية", reason: "انتقال سكن العائلة إلى منطقة بعيدة" };

describe("طلب نقل التلميذ", () => {
  it("يرفض الطلب الناقص", () => expect(validateStudentTransfer({ ...completeForm, targetSchool: "" })).toContain("إكمال"));
  it("يرفض رقم ولي الأمر غير الصحيح", () => expect(validateStudentTransfer({ ...completeForm, phone: "123" })).toContain("هاتف"));
  it("يقبل الطلب المكتمل", () => expect(validateStudentTransfer(completeForm)).toBeNull());
});
