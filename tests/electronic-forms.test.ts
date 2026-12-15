import { describe, expect, it } from "vitest";
import { DEFAULT_APP_CONTENT, parseElectronicFormButtons } from "../shared/app-content";

describe("الاستمارات الإلكترونية", () => {
  it("تحتوي على إعدادات افتراضية قابلة للعرض", () => {
    const buttons = parseElectronicFormButtons(DEFAULT_APP_CONTENT.electronicFormsButtons);
    expect(DEFAULT_APP_CONTENT.electronicFormsLabel).toBe("الاستمارات الإلكترونية");
    expect(buttons).toHaveLength(5);
    expect(buttons[0]).toMatchObject({ label: "التسجيل الإلكتروني", url: "/register" });
  });

  it("تقبل الروابط الداخلية وروابط https فقط وتتجاهل البيانات غير الصالحة", () => {
    const buttons = parseElectronicFormButtons(JSON.stringify([
      { id: "internal", label: "نموذج داخلي", url: "/register" },
      { id: "external", label: "رابط خارجي", url: "https://example.com/form" },
      { id: "unsafe", label: "رابط غير آمن", url: "javascript:alert(1)" },
      { id: "missing", label: "بدون رابط" },
    ]));
    expect(buttons.map((button) => button.id)).toEqual(["internal", "external"]);
  });
});
