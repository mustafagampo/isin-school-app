import { describe, expect, it } from "vitest";
import { DEFAULT_CREDIT_TEXT, DEFAULT_CREDIT_URL, parseFooterCredit, serializeFooterCredit } from "../shared/footer-credit";

describe("توقيع التطوير", () => {
  it("النص العادي القديم يبقى ظاهراً بالرابط الافتراضي", () => {
    expect(parseFooterCredit("صمم بواسطة سومر تك")).toEqual({ text: "صمم بواسطة سومر تك", url: DEFAULT_CREDIT_URL, visible: true });
    expect(parseFooterCredit("")).toEqual({ text: DEFAULT_CREDIT_TEXT, url: DEFAULT_CREDIT_URL, visible: true });
  });
  it("يحفظ الإخفاء والرابط المخصص ويقرؤهما", () => {
    const hidden = serializeFooterCredit({ text: "برمجة سومر تك", url: DEFAULT_CREDIT_URL, visible: false });
    expect(parseFooterCredit(hidden)).toEqual({ text: "برمجة سومر تك", url: DEFAULT_CREDIT_URL, visible: false });
    const custom = serializeFooterCredit({ text: "سومر تك", url: "https://sumertech.example", visible: true });
    expect(parseFooterCredit(custom)).toEqual({ text: "سومر تك", url: "https://sumertech.example", visible: true });
  });
  it("الظاهر بالرابط الافتراضي يُحفظ نصاً عادياً", () => {
    expect(serializeFooterCredit({ text: "صمم بواسطة سومر تك", url: DEFAULT_CREDIT_URL, visible: true })).toBe("صمم بواسطة سومر تك");
  });
  it("الرابط الفارغ يعني نصاً بلا رابط، والرابط غير الآمن يُهمل", () => {
    expect(parseFooterCredit(serializeFooterCredit({ text: "سومر تك", url: "", visible: true })).url).toBe("");
    expect(parseFooterCredit('{"credit":{"text":"x","url":"javascript:alert(1)","visible":true}}').url).toBe("");
  });
  it("JSON تالف يُعامل كنص", () => {
    expect(parseFooterCredit("{oops").visible).toBe(true);
  });
});
