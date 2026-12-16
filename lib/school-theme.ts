import { useMemo } from "react";
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from "react-native";
import { useThemeContext } from "@/lib/theme-provider";

/** لوحة ألوان الوضع الداكن، مع دلالات واضحة لكل سطح ونوع نص. */
export const darkSchoolColors = {
  onGold: "#061A32", goldFill: "#F4D269", navy: "#061A31", blue: "#F4D269", gold: "#F4D269", ink: "#F6FAFF", muted: "#C8D5E5", canvas: "#061A31", surface: "#0E2946", border: "#294766", white: "#F6FAFF", onDark: "#FFFFFF", green: "#72D69B", red: "#FF9AA2", paleBlue: "#153958", paleGold: "#4D421C", input: "#0B2440", placeholder: "#AFC1D6", imageText: "#FFFFFF",
} as const;

/** لوحة ألوان الوضع النهاري، مع نصوص داكنة كافية التباين على الأسطح الفاتحة. */
export const lightSchoolColors = {
  onGold: "#231800", goldFill: "#F3BE3A", navy: "#061A31", blue: "#1B4F8F", gold: "#8A6100", ink: "#0F1B2D", muted: "#4A5A70", canvas: "#F4F7FB", surface: "#FFFFFF", border: "#D3DDEA", white: "#0F1B2D", onDark: "#FFFFFF", green: "#176C43", red: "#B83F52", paleBlue: "#E6EEF8", paleGold: "#FFF1CC", input: "#F4F7FB", placeholder: "#64748B", imageText: "#FFFFFF",
} as const;

export type SchoolColors = { [Key in keyof typeof darkSchoolColors]: string };
type NativeStyle = ViewStyle | TextStyle | ImageStyle;
type PaletteKey = keyof typeof darkSchoolColors;

const COLOR_PROPERTIES = new Set(["color", "backgroundColor", "borderColor", "borderTopColor", "borderBottomColor", "borderLeftColor", "borderRightColor", "shadowColor", "textShadowColor"]);
const TEXT_PROPERTIES = new Set(["color", "textShadowColor"]);

/**
 * تربط هذه الخريطة الألوان التاريخية بالدور البصري المقصود بدلاً من تثبيت لونها.
 * بذلك يتبدل كل نص أو سطح قديم إلى اللون المناسب في كل سمة.
 */
const LEGACY_COLOR_TOKENS: Record<string, PaletteKey> = {
  "#061A32": "onGold",
  "#071A33": "navy", "#061A31": "navy", "#0B2544": "navy", "#0B2945": "navy", "#1A3356": "navy",
  "#102A47": "surface", "#0E2946": "surface", "#F8FAFD": "input", "#F7F9FC": "input", "#F1F5FA": "input",
  "#F2C94C": "gold", "#F4D269": "gold", "#A86F00": "gold", "#875C00": "gold", "#9A6D06": "gold", "#755402": "gold", "#765812": "gold", "#997F24": "gold", "#D4AF37": "gold",
  "#FFFFFF": "white", "#F6FAFF": "white", "#111827": "ink", "#111111": "ink", "#1C1C1C": "ink", "#10243B": "ink", "#102A43": "ink",
  "#C9D5E5": "muted", "#C8D5E5": "muted", "#C7D6EA": "muted", "#9FB3C8": "muted", "#7D91AA": "muted", "#637080": "muted", "#52667C": "muted", "#465A70": "muted", "#3D4B5B": "muted", "#74889C": "muted", "#627D98": "muted", "#64748B": "muted", "#5D728B": "muted",
  "#203B5E": "border", "#294766": "border", "#E4E8EC": "border", "#E1E6EB": "border", "#D8E0E7": "border", "#D8E1EA": "border", "#CBD7E3": "border", "#D9E2EC": "border", "#D9E4F0": "border", "#E6ECF3": "border", "#EDF2F7": "border",
  "#173A60": "paleBlue", "#153958": "paleBlue", "#E8F0F8": "paleBlue", "#E7F0F8": "paleBlue", "#E9EEF5": "paleBlue", "#314A67": "paleBlue",
  "#4C411C": "paleGold", "#4D421C": "paleGold", "#FFF3D1": "paleGold", "#FFF5D6": "paleGold", "#36402A": "paleGold",
  "#67D391": "green", "#72D69B": "green", "#177245": "green", "#176C43": "green",
  "#FF8C94": "red", "#FF9AA2": "red", "#C94757": "red", "#B83F52": "red", "#E4405F": "red",
  "#5C9EFF": "blue", "#7FB0FF": "blue", "#1E5BB8": "blue", "#1877F2": "blue",
};

export function useSchoolColors(): SchoolColors {
  const { colorScheme } = useThemeContext();
  return colorScheme === "light" ? lightSchoolColors : darkSchoolColors;
}

function resolveSemanticColor(value: string, property: string, palette: SchoolColors): string {
  const normalized = value.toUpperCase();
  if (normalized === "#FFFFFF" || normalized === "#F6FAFF") return TEXT_PROPERTIES.has(property) ? palette.ink : palette.surface;
  const token = LEGACY_COLOR_TOKENS[normalized];
  // الكحلي وخلفية الصفحة قيمتهما واحدة في الوضع الداكن، فالخلفية تتبع خلفية السمة.
  if (token === "navy" && property === "backgroundColor") return palette.canvas;
  if (token === "navy" && TEXT_PROPERTIES.has(property)) return palette.ink;
  if (token === "gold" && property === "backgroundColor") return palette.goldFill;
  return token ? palette[token] : value;
}

function semanticToken(value: unknown): PaletteKey | null {
  if (typeof value !== "string") return null;
  return LEGACY_COLOR_TOKENS[value.toUpperCase()] ?? null;
}

function mapStyle(style: NativeStyle, palette: SchoolColors): NativeStyle {
  const flattened = StyleSheet.flatten(style) as NativeStyle;
  const mapped: Record<string, unknown> = { ...flattened };
  for (const [property, value] of Object.entries(mapped)) {
    if (COLOR_PROPERTIES.has(property) && typeof value === "string") {
      mapped[property] = resolveSemanticColor(value, property, palette);
    }
  }
  return mapped as NativeStyle;
}

/** يحول التنسيقات الثابتة إلى لوحة السمة المختارة عند كل إعادة رسم. */
export function useSchoolStyles<T extends Record<string, NativeStyle>>(styles: T): T {
  const colors = useSchoolColors();
  return useMemo(() => Object.fromEntries(Object.entries(styles).map(([key, value]) => [key, mapStyle(value, colors)])) as T, [colors, styles]);
}
