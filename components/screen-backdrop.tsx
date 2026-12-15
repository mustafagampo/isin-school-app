import { StyleSheet } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Pattern, RadialGradient, Rect, Stop } from "react-native-svg";
import { useThemeContext } from "@/lib/theme-provider";

/** خلفية الصفحات: تدرج كحلي مع هالات ضوء ونقاط ناعمة، بنفس لغة بطاقة الترحيب. */
export function ScreenBackdrop() {
  const { colorScheme } = useThemeContext();
  const dark = colorScheme !== "light";
  const top = dark ? "#0C2C4F" : "#F4F7FB";
  const bottom = dark ? "#061A31" : "#FFFFFF";
  const glow = dark ? "#2A6AAE" : "#9CC0E8";
  const gold = dark ? "#F4D269" : "#E6B93C";
  const dot = dark ? "#FFFFFF" : "#0B2A4A";

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id="bgv" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={top} />
          <Stop offset="0.55" stopColor={bottom} />
          <Stop offset="1" stopColor={bottom} />
        </LinearGradient>
        <RadialGradient id="glowA" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={glow} stopOpacity={dark ? 0.34 : 0.35} />
          <Stop offset="1" stopColor={glow} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="glowB" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={gold} stopOpacity={dark ? 0.1 : 0.16} />
          <Stop offset="1" stopColor={gold} stopOpacity="0" />
        </RadialGradient>
        <Pattern id="bgdots" width="16" height="16" patternUnits="userSpaceOnUse">
          <Circle cx="1.5" cy="1.5" r="1" fill={dot} fillOpacity={dark ? 0.05 : 0.05} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#bgv)" />
      <Rect width="100%" height="100%" fill="url(#bgdots)" />
      <Circle cx="105%" cy="-2%" r="260" fill="url(#glowA)" />
      <Circle cx="-8%" cy="96%" r="230" fill="url(#glowB)" />
      <Circle cx="100%" cy="0" r="170" fill="none" stroke={dot} strokeOpacity={dark ? 0.06 : 0.07} strokeWidth="1" />
      <Circle cx="100%" cy="0" r="125" fill="none" stroke={dot} strokeOpacity={dark ? 0.06 : 0.07} strokeWidth="1" />
    </Svg>
  );
}
