import { useResponsive } from "@/lib/responsive";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useSchoolColors } from "@/lib/school-theme";
import { useThemeContext } from "@/lib/theme-provider";

export type ServiceVariant = "fees" | "transfer" | "register" | "driver" | "route" | "jobs";

const ACCENTS: Record<ServiceVariant, { dark: string; light: string }> = {
  fees: { dark: "#F4D269", light: "#B07A00" },
  transfer: { dark: "#6FB3FF", light: "#1F6FD1" },
  register: { dark: "#6EDBA0", light: "#178A57" },
  driver: { dark: "#FFA45C", light: "#C55A0F" },
  route: { dark: "#55D6E0", light: "#0C8A99" },
  jobs: { dark: "#B79CFF", light: "#6B45D6" },
};

/** رسم خطي خاص بكل خدمة، يظهر خفيفاً في زاوية البطاقة. */
function Art({ variant, color }: { variant: ServiceVariant; color: string }) {
  const p = { stroke: color, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (variant) {
    case "fees":
      return <G {...p}><Rect x="8" y="30" width="62" height="38" rx="7" /><Circle cx="39" cy="49" r="10" /><Path d="M16 38v0M62 60v0" /><Circle cx="76" cy="70" r="13" /><Path d="M76 64v12M72 68h7" /></G>;
    case "transfer":
      return <G {...p}><Circle cx="22" cy="28" r="11" /><Circle cx="78" cy="72" r="11" /><Path d="M36 22c18 -8 34 0 38 14" /><Path d="M68 34l6 4l4 -7" /><Path d="M64 78c-18 8 -34 0 -38 -14" /><Path d="M32 66l-6 -4l-4 7" /></G>;
    case "register":
      return <G {...p}><Path d="M20 14h34l16 16v52a4 4 0 0 1 -4 4H20a4 4 0 0 1 -4 -4V18a4 4 0 0 1 4 -4z" /><Path d="M54 14v16h16" /><Path d="M28 46h30M28 58h22M28 70h16" /><Path d="M70 76l16 -22l6 4l-16 22l-9 3z" /></G>;
    case "driver":
      return <G {...p}><Rect x="10" y="22" width="72" height="46" rx="10" /><Path d="M10 46h72" /><Rect x="18" y="29" width="16" height="12" rx="3" /><Rect x="40" y="29" width="16" height="12" rx="3" /><Rect x="62" y="29" width="14" height="12" rx="3" /><Circle cx="28" cy="74" r="7" /><Circle cx="64" cy="74" r="7" /></G>;
    case "route":
      return <G {...p}><Path d="M24 80c26 0 -6 -24 22 -30s26 -2 30 -28" strokeDasharray="2 7" /><Circle cx="24" cy="80" r="6" /><Path d="M76 22m-10 0a10 10 0 1 1 20 0c0 10 -10 20 -10 20s-10 -10 -10 -20z" /><Circle cx="76" cy="22" r="3" /></G>;
    case "jobs":
      return <G {...p}><Rect x="12" y="32" width="76" height="46" rx="8" /><Path d="M36 32v-8a5 5 0 0 1 5 -5h18a5 5 0 0 1 5 5v8" /><Path d="M12 52h76" /><Rect x="44" y="47" width="12" height="11" rx="3" /></G>;
  }
}

type Props = { variant: ServiceVariant; icon: keyof typeof MaterialIcons.glyphMap; label: string; onPress: () => void };

export function ServiceCard({ variant, icon, label, onPress }: Props) {
  const colors = useSchoolColors();
  const { gridBasis } = useResponsive();
  const { colorScheme } = useThemeContext();
  const dark = colorScheme !== "light";
  const accent = ACCENTS[variant][dark ? "dark" : "light"];
  const id = `sv-${variant}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{ color: `${accent}33` }}
      style={({ pressed }) => [styles.pressable, { flexBasis: gridBasis }, pressed && styles.pressed]}
    >
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${accent}${dark ? "47" : "55"}` }]}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={accent} stopOpacity={dark ? 0.26 : 0.16} />
              <Stop offset="0.7" stopColor={accent} stopOpacity="0.03" />
              <Stop offset="1" stopColor={accent} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
        <View style={styles.art} pointerEvents="none">
          <Svg width={116} height={116} viewBox="0 0 100 100" opacity={dark ? 0.3 : 0.34}><Art variant={variant} color={accent} /></Svg>
        </View>
        <View style={styles.top}>
          <View style={[styles.iconCircle, { backgroundColor: accent }]}><MaterialIcons name={icon} size={22} color={dark ? "#061A32" : "#FFFFFF"} /></View>
          <MaterialIcons name="arrow-outward" size={18} color={accent} />
        </View>
        <Text numberOfLines={2} style={[styles.label, { color: colors.ink }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { flexBasis: "48%", flexGrow: 1 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  card: { borderRadius: 24, borderWidth: 1, elevation: 2, justifyContent: "space-between", minHeight: 136, overflow: "hidden", padding: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.14, shadowRadius: 7 },
  art: { bottom: -16, end: -14, position: "absolute" },
  top: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" },
  iconCircle: { alignItems: "center", borderRadius: 21, height: 42, justifyContent: "center", width: 42 },
  label: { fontSize: 14, fontWeight: "900", lineHeight: 21, marginTop: 14, textAlign: "left" },
});
