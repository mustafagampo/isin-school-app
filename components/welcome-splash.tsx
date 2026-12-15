import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { schoolColors } from "@/components/school-ui";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";

const SPLASH_DURATION = 4000;

export function WelcomeSplash({ onFinish }: { onFinish: () => void }) {
  const colors = useSchoolColors();
  const styles = useSchoolStyles(baseStyles);
  const opacity = useSharedValue(0);
  const logoScale = useSharedValue(0.72);
  const logoTilt = useSharedValue(-7);
  const glowScale = useSharedValue(0.8);
  const footerOpacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 320 });
    logoScale.value = withTiming(1, { duration: 720, easing: Easing.out(Easing.cubic) });
    logoTilt.value = withTiming(0, { duration: 720, easing: Easing.out(Easing.cubic) });
    glowScale.value = withRepeat(withSequence(withTiming(1.14, { duration: 1150, easing: Easing.inOut(Easing.quad) }), withTiming(0.92, { duration: 1150, easing: Easing.inOut(Easing.quad) })), -1, false);
    footerOpacity.value = withDelay(650, withTiming(1, { duration: 500 }));
    const timeout = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 420 }, (finished) => { if (finished) runOnJS(onFinish)(); });
    }, SPLASH_DURATION - 420);
    return () => clearTimeout(timeout);
  }, [footerOpacity, glowScale, logoScale, logoTilt, onFinish, opacity]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: logoScale.value }, { rotate: `${logoTilt.value}deg` }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.24 + glowScale.value * 0.26, transform: [{ scale: glowScale.value }] }));
  const footerStyle = useAnimatedStyle(() => ({ opacity: footerOpacity.value, transform: [{ translateY: (1 - footerOpacity.value) * 10 }] }));

  return <Animated.View style={[styles.container, containerStyle]}><View style={styles.topGlow} /><View style={styles.center}><Animated.View style={[styles.glow, glowStyle]} /><Animated.View style={[styles.logoWrap, logoStyle]}><Image source={require("../assets/images/logo-transparent.png")} resizeMode="contain" style={styles.logo} accessibilityLabel="شعار مدرسة إيسن" /></Animated.View><Text style={[styles.schoolName, { color: colors.imageText }]}>مدرسة إيسن الابتدائية</Text></View><Animated.View style={[styles.footer, footerStyle]}><View style={styles.footerLine} /><Text style={styles.footerText}>صُمم بواسطة شركة سومر تك</Text></Animated.View></Animated.View>;
}

const baseStyles = StyleSheet.create({ container: { ...StyleSheet.absoluteFillObject, alignItems: "center", backgroundColor: schoolColors.navy, justifyContent: "center", zIndex: 999 }, topGlow: { backgroundColor: "#173A60", borderRadius: 230, height: 460, opacity: 0.55, position: "absolute", right: -190, top: -195, width: 460 }, center: { alignItems: "center", justifyContent: "center", marginTop: -22 }, glow: { backgroundColor: schoolColors.gold, borderRadius: 120, height: 180, opacity: 0.32, position: "absolute", width: 180 }, logoWrap: { alignItems: "center", backgroundColor: "transparent", height: 142, justifyContent: "center", width: 142 }, logo: { height: 142, width: 142 }, schoolName: { fontSize: 24, fontWeight: "900", marginTop: 25, textAlign: "center" }, footer: { alignItems: "center", bottom: 52, position: "absolute" }, footerLine: { backgroundColor: schoolColors.gold, borderRadius: 4, height: 2, marginBottom: 12, width: 44 }, footerText: { color: schoolColors.muted, fontSize: 12, fontWeight: "700", textAlign: "center" } });
