import { describe, expect, it } from "vitest";
import { normalizeStorageUrl } from "../lib/storage-url";

const API = "https://isinschool-acmgzydv.manus.space";

describe("normalizeStorageUrl", () => {
  it("يستبدل المضيف الداخلي بعنوان الخادم العام", () => {
    expect(normalizeStorageUrl("https://abc-uc.a.run.app/manus-storage/school-app/banners/b.png", API)).toBe(`${API}/manus-storage/school-app/banners/b.png`);
  });
  it("يحوّل المسار النسبي", () => {
    expect(normalizeStorageUrl("/manus-storage/x.png", API)).toBe(`${API}/manus-storage/x.png`);
  });
  it("لا يغيّر الروابط الخارجية العادية", () => {
    expect(normalizeStorageUrl("https://isinschools.org/images/logo.png", API)).toBe("https://isinschools.org/images/logo.png");
  });
  it("يتعامل مع القيم الفارغة", () => {
    expect(normalizeStorageUrl("", API)).toBe("");
    expect(normalizeStorageUrl("/manus-storage/x.png", "")).toBe("/manus-storage/x.png");
  });
});
