import { describe, expect, it } from "vitest";
import { DEFAULT_NOTIFICATION_PREFERENCES, normalizeNotificationPreferences } from "../lib/notification-preferences";

describe("تفضيلات الإشعارات", () => {
  it("تعيد القيم الافتراضية عند غياب البيانات", () => {
    expect(normalizeNotificationPreferences(undefined)).toEqual(DEFAULT_NOTIFICATION_PREFERENCES);
    expect(normalizeNotificationPreferences("x")).toEqual(DEFAULT_NOTIFICATION_PREFERENCES);
  });
  it("تحافظ على الخيارات المحفوظة وتتجاهل القيم غير المنطقية", () => {
    expect(normalizeNotificationPreferences({ news: false, gallery: "no", update: false })).toEqual({ news: false, gallery: true, update: false });
  });
});
