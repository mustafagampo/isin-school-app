import { describe, expect, it } from "vitest";
import { validateBusSubscription, validateDriverRegistration } from "../lib/transport-forms";

const photo = { uri: "file:///photo.jpg", fileName: "photo.jpg", fileSize: 1024 };

describe("نماذج النقل", () => {
  it("يرفض تسجيل السائق حين تنقص المستندات", () => {
    expect(validateDriverRegistration({ driverName: "سائق اختبار", phone: "07801234567", carType: "باص", address: "الديوانية", registrationStatus: "نعم", commitment: "نعم" }, null, photo)).toContain("الهوية الوطنية");
  });

  it("يقبل بيانات السائق المكتملة", () => {
    expect(validateDriverRegistration({ driverName: "سائق اختبار", phone: "07801234567", carType: "باص", address: "الديوانية", registrationStatus: "نعم", commitment: "نعم" }, photo, photo)).toBeNull();
  });

  it("يتحقق من بيانات تلاميذ خطوط النقل", () => {
    expect(validateBusSubscription({ parentPhone: "07801234567", alternatePhone: "", areaName: "الجامعة", fullAddress: "قرب المدرسة", students: [{ id: "1", name: "تلميذ اختبار", className: "الأول الابتدائي", photo }] })).toBeNull();
  });
});
