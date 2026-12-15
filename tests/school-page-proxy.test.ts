import { describe, expect, it } from "vitest";
import { getAllowedSchoolUrl } from "../server/school-page-proxy";

describe("وسيط صفحات المدرسة", () => {
  it("يقبل مسارات الخدمات الرسمية المحددة فقط", () => {
    expect(getAllowedSchoolUrl(undefined, "support")?.toString()).toBe("https://isinschools.org/support.php");
    expect(getAllowedSchoolUrl("/job_application.php", undefined)?.toString()).toBe("https://isinschools.org/job_application.php");
  });

  it("يرفض أي نطاق خارجي لمنع تحويل الوسيط إلى طلب غير مقيد", () => {
    expect(getAllowedSchoolUrl("https://example.com", undefined)).toBeNull();
  });
});
