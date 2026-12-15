import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import Svg, { Circle, Defs, LinearGradient, Path, Pattern, Rect, Stop } from "react-native-svg";

// بطاقة العلامة الرئيسية: تبقى كحلية بالوضعين النهاري والليلي مثل بطاقات التطبيقات المصرفية.
const GOLD = "#F4D269";
const INK = "#F6FAFF";
const MUTED = "#B9C9DC";

type Props = { kicker: string; title: string; body: string; action: string; onPress: () => void };

export function HomeHero({ kicker, title, body, action, onPress }: Props) {
  return (
    <View style={styles.shadow}>
      <View style={styles.card}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
          <Defs>
            <LinearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#15406B" />
              <Stop offset="0.6" stopColor="#0B2A4A" />
              <Stop offset="1" stopColor="#071C35" />
            </LinearGradient>
            <LinearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={GOLD} stopOpacity="0" />
              <Stop offset="0.5" stopColor={GOLD} stopOpacity="0.9" />
              <Stop offset="1" stopColor={GOLD} stopOpacity="0" />
            </LinearGradient>
            <Pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
              <Circle cx="1.5" cy="1.5" r="1" fill="#FFFFFF" fillOpacity="0.07" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#hg)" />
          <Rect width="100%" height="100%" fill="url(#dots)" />
          <Circle cx="100%" cy="0" r="150" fill="none" stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="1" />
          <Circle cx="100%" cy="0" r="112" fill="none" stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="1" />
          <Circle cx="100%" cy="0" r="74" fill={GOLD} fillOpacity="0.06" />
          <Path d="M0 0 H400" stroke="url(#edge)" strokeWidth="2" />
        </Svg>
        <Image source={require("../assets/images/logo-transparent.png")} resizeMode="contain" style={styles.watermark} />

        <View style={styles.pill}>
          <View style={styles.pillDot} />
          <Text style={styles.pillText}>{kicker}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>

        <Pressable accessibilityRole="button" accessibilityLabel={action} onPress={onPress} android_ripple={{ color: "rgba(6,26,50,0.18)" }} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
          <Text style={styles.ctaText}>{action}</Text>
          <View style={styles.ctaArrow}><MaterialIcons name="arrow-back" size={18} color={GOLD} /></View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { borderRadius: 28, elevation: 6, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 14 },
  card: { backgroundColor: "#0B2A4A", borderColor: "rgba(255,255,255,0.10)", borderRadius: 28, borderWidth: 1, overflow: "hidden", padding: 22 },
  watermark: { bottom: -34, height: 190, opacity: 0.05, position: "absolute", start: -34, width: 190 },
  pill: { alignItems: "center", alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.09)", borderColor: "rgba(255,255,255,0.14)", borderRadius: 20, borderWidth: 1, flexDirection: "row", gap: 7, paddingHorizontal: 12, paddingVertical: 6 },
  pillDot: { backgroundColor: GOLD, borderRadius: 4, height: 7, width: 7 },
  pillText: { color: INK, fontSize: 11.5, fontWeight: "800" },
  title: { color: INK, fontSize: 29, fontWeight: "900", lineHeight: 42, marginTop: 20, textAlign: "left" },
  body: { color: MUTED, fontSize: 13.5, lineHeight: 22, marginTop: 8, textAlign: "left" },
  cta: { alignItems: "center", backgroundColor: GOLD, borderRadius: 18, flexDirection: "row", height: 54, justifyContent: "space-between", marginTop: 24, overflow: "hidden", paddingEnd: 8, paddingStart: 20 },
  ctaText: { color: "#061A32", fontSize: 15, fontWeight: "900" },
  ctaArrow: { alignItems: "center", backgroundColor: "#061A32", borderRadius: 14, height: 38, justifyContent: "center", width: 38 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
});
