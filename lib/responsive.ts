import { useWindowDimensions } from "react-native";

export type SizeTier = "compact" | "medium" | "expanded";

/**
 * مقاسات الشاشة:
 * - compact: هواتف (أقل من 600)، بدون أي تغيير.
 * - medium: تابلت وهواتف أفقية (600 إلى 999)، عمود محتوى في الوسط.
 * - expanded: لابتوب أندرويد وشاشات كبيرة (1000 فأكثر)، عمود أعرض وثلاثة أعمدة للبطاقات.
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const tier: SizeTier = width >= 1000 ? "expanded" : width >= 600 ? "medium" : "compact";
  const maxWidth = tier === "expanded" ? 980 : tier === "medium" ? 680 : width;
  const columns = tier === "expanded" ? 3 : 2;
  return { width, height, tier, maxWidth, columns, contentWidth: Math.min(width, maxWidth), isLarge: tier !== "compact", gridBasis: columns === 3 ? ("31.5%" as const) : ("48%" as const) };
}
