import { describe, expect, it } from "vitest";
import { buildContentNotifications } from "../lib/content-notifications";

describe("مركز إشعارات المحتوى", () => {
  it("ينشئ إشعارات للأخبار والألبومات مع مسارات فتح صحيحة", () => {
    const notifications = buildContentNotifications(
      [{ id: "17", title: "خبر المدرسة", date: "2026-08-22", imageUrl: null }],
      [{ id: "9", title: "فعالية الصفوف", category: "الأنشطة والفعاليات", imageUrl: "https://example.test/album.jpg" }],
    );
    expect(notifications).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "news-17", type: "news", route: "/news/17" }),
      expect.objectContaining({ id: "gallery-9", type: "gallery", route: "/gallery/9" }),
    ]));
  });
});
