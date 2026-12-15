import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const { themeColors } = require("../theme.config") as {
  themeColors: Record<string, { light: string; dark: string }>;
};

function luminance(hex: string) {
  const channels = hex.replace("#", "").match(/.{2}/g)?.map((value) => parseInt(value, 16) / 255) ?? [];
  const linear = channels.map((value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(foreground: string, background: string) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("ألوان الوضعين النهاري والليلي", () => {
  it("يستخدم خلفية بيضاء ونصاً أسود في الوضع النهاري", () => {
    expect(themeColors.background.light).toBe("#FFFFFF");
    expect(themeColors.foreground.light).toBe("#111111");
  });

  for (const scheme of ["light", "dark"] as const) {
    it(`يوفر تبايناً عالياً للنصوص في الوضع ${scheme === "light" ? "النهاري" : "الليلي"}`, () => {
      expect(contrast(themeColors.foreground[scheme], themeColors.background[scheme])).toBeGreaterThanOrEqual(7);
      expect(contrast(themeColors.muted[scheme], themeColors.background[scheme])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(themeColors.primary[scheme], themeColors.surface[scheme])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(themeColors.error[scheme], themeColors.surface[scheme])).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("يربط الشاشات والمكوّنات ذات الأسطح النصية الخاصة بنظام السمة", () => {
    const files = [
      "app/notifications.tsx",
      "app/register.tsx",
      "app/web.tsx",
      "components/content-notification-drawer.tsx",
      "components/home-banner-carousel.tsx",
      "components/welcome-splash.tsx",
    ];

    for (const file of files) {
      const source = readFileSync(join(process.cwd(), file), "utf8");
      expect(source).toMatch(/useSchoolStyles|useSchoolColors/);
    }
  });
});
