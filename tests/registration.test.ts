import { describe, expect, it } from "vitest";
import { RegistrationForm, validateRegistration } from "../lib/registration-validation";

const form: RegistrationForm = { parentName: "ولي أمر", parentJob: "", parentWork: "", parentNationalId: "123", parentMotherName: "", fatherPhone: "07700000000", motherPhone: "", familyCount: "", studentOrder: "", livesWith: "", relation: "", fatherEducation: "", motherEducation: "", socialStatus: "", address: "الديوانية", studentName: "تلميذ تجريبي", studentClass: "الاول", birthDate: "2019-01-01", birthPlace: "الديوانية", studentNationalId: "", medicalStatus: "" };

describe("التحقق من استمارة التسجيل", () => {
  it("يرفض الاستمارة من دون صورة شخصية", () => expect(validateRegistration(form, null)).toContain("صورة"));
  it("يقبل البيانات المكتملة والصورة المقبولة", () => expect(validateRegistration(form, { uri: "file:///photo.jpg", fileSize: 1024 })).toBeNull());
  it("يرفض الصورة التي تتجاوز الحد", () => expect(validateRegistration(form, { uri: "file:///photo.jpg", fileSize: 6 * 1024 * 1024 })).toContain("5 ميغابايت"));
});
