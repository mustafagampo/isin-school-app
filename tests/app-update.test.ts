import { describe, expect, it } from "vitest";
import { isVersionOlder } from "../lib/app-update";
import { buildUpdateNotification } from "../lib/content-notifications";
import { DEFAULT_APP_CONTENT } from "../shared/app-content";

describe("إلزام التحديث", () => {
  it("يقارن الإصدارات الرقمية بالتسلسل الصحيح", () => {
    expect(isVersionOlder("1.0.0", "1.0.1")).toBe(true);
    expect(isVersionOlder("1.9.9", "2.0.0")).toBe(true);
    expect(isVersionOlder("1.10.0", "1.9.9")).toBe(false);
    expect(isVersionOlder("2.0", "2.0.0")).toBe(false);
  });

  it("يتضمن مفاتيح التحكم المركزية في رابطَي التحديث", () => {
    expect(DEFAULT_APP_CONTENT).toHaveProperty("updateEnabled");
    expect(DEFAULT_APP_CONTENT).toHaveProperty("latestAppVersion");
    expect(DEFAULT_APP_CONTENT.minimumAppVersion).toBe("1.0.0");
    expect(DEFAULT_APP_CONTENT).toHaveProperty("googlePlayUpdateUrl");
    expect(DEFAULT_APP_CONTENT).toHaveProperty("directDownloadUpdateUrl");
  });

  it("يبني إشعار تحديث قابلًا للعرض داخل الجرس", () => {
    expect(buildUpdateNotification({ version: "1.2.0", title: "تحديث جديد", message: "حدّث التطبيق", releaseNotes: "تحسينات" })).toMatchObject({
      id: "update-1.2.0",
      type: "update",
      title: "تحديث جديد",
      subtitle: "تحسينات",
    });
    expect(buildUpdateNotification(null)).toBeNull();
  });
});
