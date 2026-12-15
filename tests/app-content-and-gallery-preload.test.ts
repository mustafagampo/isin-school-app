import { describe, expect, it } from "vitest";
import { preloadGalleryAlbums } from "../lib/gallery-preload";
import { DEFAULT_APP_CONTENT, isServiceCardEnabled, SERVICE_CARD_KEYS } from "../shared/app-content";

describe("المحتوى المركزي الموسع", () => {
  it("يوفر حقول البطاقات والتبويبات والبنرات المطلوبة", () => {
    expect(DEFAULT_APP_CONTENT.homeNewsCardLabel).toBeTruthy();
    expect(DEFAULT_APP_CONTENT.tabGalleryLabel).toBeTruthy();
    expect(DEFAULT_APP_CONTENT.registrationHeaderTitle).toBeTruthy();
    expect(DEFAULT_APP_CONTENT.banner1ImageUrl).toMatch(/^https:\/\//);
    expect(DEFAULT_APP_CONTENT.banner3Route).toMatch(/^\//);
  });

  it("يوفر ستة مفاتيح لتشغيل بطاقات الخدمات ورسالة توقف مركزية", () => {
    expect(SERVICE_CARD_KEYS).toHaveLength(6);
    expect(SERVICE_CARD_KEYS.every((key) => isServiceCardEnabled(DEFAULT_APP_CONTENT[key]))).toBe(true);
    expect(isServiceCardEnabled("false")).toBe(false);
    expect(DEFAULT_APP_CONTENT.serviceClosedMessage).toContain("التواصل");
  });
});

describe("تحميل المعرض المتدرج", () => {
  it("يجلب تفاصيل كل ألبوم ويحمّل الصور على دفعات محدودة", async () => {
    const requested: string[] = [];
    const prefetched: string[][] = [];
    await preloadGalleryAlbums({
      albums: [{ id: "a", imageUrl: "https://school.test/a-cover.jpg" }, { id: "b", imageUrl: "https://school.test/b-cover.jpg" }],
      fetchDetail: async (id) => {
        requested.push(id);
        return { images: [`https://school.test/${id}-1.jpg`, `https://school.test/${id}-2.jpg`, `https://school.test/${id}-3.jpg`] };
      },
      prefetchImages: async (urls) => { prefetched.push(urls); },
      shouldContinue: () => true,
      concurrency: 2,
      imageBatchSize: 2,
    });
    expect(requested.sort()).toEqual(["a", "b"]);
    expect(prefetched[0]).toEqual(["https://school.test/a-cover.jpg", "https://school.test/b-cover.jpg"]);
    expect(prefetched.slice(1)).toHaveLength(4);
    expect(prefetched.slice(1).every((batch) => batch.length <= 2)).toBe(true);
  });
});
