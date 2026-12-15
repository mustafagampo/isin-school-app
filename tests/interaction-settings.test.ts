import { describe, expect, it } from "vitest";
import { DEFAULT_INTERACTION_SETTINGS, normalizeInteractionSettings } from "../lib/interaction-settings";

describe("إعدادات التفاعل", () => {
  it("يعيد الإعدادات الافتراضية للبيانات غير الصالحة", () => { expect(normalizeInteractionSettings(null)).toEqual(DEFAULT_INTERACTION_SETTINGS); });
  it("يحفظ قيم الصوت والاهتزاز الصحيحة", () => { expect(normalizeInteractionSettings({ clickSoundEnabled: false, hapticsEnabled: true })).toEqual({ clickSoundEnabled: false, hapticsEnabled: true }); });
});
