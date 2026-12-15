import { useEffect } from "react";
import { Image, type LayoutChangeEvent, StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSchoolColors } from "@/lib/school-theme";

const NEON_GOLD = "#F2C94C";

function useContinuousBorderMotion() {
  const progress = useSharedValue(0);
  const bounds = useSharedValue({ height: 0, width: 0 });
  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 15000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(progress);
  }, [progress]);

  const onLayout = (event: LayoutChangeEvent) => { bounds.value = event.nativeEvent.layout; };
  const runnerStyle = useAnimatedStyle(() => {
    const { width, height } = bounds.value;
    if (!width || !height) return { opacity: 0 };
    const offset = 3;
    const pathWidth = width + offset * 2;
    const pathHeight = height + offset * 2;
    const radius = Math.min(25, pathWidth / 2, pathHeight / 2);
    const horizontal = Math.max(0, pathWidth - radius * 2);
    const vertical = Math.max(0, pathHeight - radius * 2);
    const curve = (Math.PI * radius) / 2;
    const perimeter = horizontal * 2 + vertical * 2 + curve * 4;
    let distance = progress.value * perimeter;
    let x = radius;
    let y = 0;
    if (distance <= horizontal) { x = radius + distance; }
    else if ((distance -= horizontal) <= curve) { const angle = -Math.PI / 2 + distance / radius; x = pathWidth - radius + Math.cos(angle) * radius; y = radius + Math.sin(angle) * radius; }
    else if ((distance -= curve) <= vertical) { x = pathWidth; y = radius + distance; }
    else if ((distance -= vertical) <= curve) { const angle = distance / radius; x = pathWidth - radius + Math.cos(angle) * radius; y = pathHeight - radius + Math.sin(angle) * radius; }
    else if ((distance -= curve) <= horizontal) { x = pathWidth - radius - distance; y = pathHeight; }
    else if ((distance -= horizontal) <= curve) { const angle = Math.PI / 2 + distance / radius; x = radius + Math.cos(angle) * radius; y = pathHeight - radius + Math.sin(angle) * radius; }
    else if ((distance -= curve) <= vertical) { x = 0; y = pathHeight - radius - distance; }
    else { distance -= vertical; const angle = Math.PI + distance / radius; x = radius + Math.cos(angle) * radius; y = radius + Math.sin(angle) * radius; }
    return { left: x - offset - 2.5, opacity: 1, top: y - offset - 2.5 };
  });
  return { onLayout, runnerStyle };
}

export function NeonBrandMark({ size = 58 }: { size?: number }) {
  return <View style={[styles.brandWrap, { height: size, width: size }]} accessibilityLabel="شعار مدرسة إيسن"><Image source={require("../assets/images/logo-transparent.png")} resizeMode="contain" style={{ height: size, width: size }} /></View>;
}

export function NeonTabBarBackground() {
  const { onLayout, runnerStyle } = useContinuousBorderMotion();
  const colors = useSchoolColors();
  return <View pointerEvents="none" onLayout={onLayout} style={styles.tabBackground}><View style={[styles.tabBaseBorder, { borderColor: `${colors.gold}85` }]} /><Animated.View style={[styles.tabRunner, runnerStyle]}><View style={[styles.tabRunnerGlow, { backgroundColor: `${colors.gold}16` }]} /><View style={[styles.tabRunnerCore, { backgroundColor: `${colors.gold}8A`, borderColor: `${colors.gold}52`, shadowColor: colors.gold }]} /></Animated.View></View>;
}

const styles = StyleSheet.create({ brandWrap: { alignItems: "center", justifyContent: "center", marginLeft: 8 }, tabBackground: { ...StyleSheet.absoluteFillObject, overflow: "visible" }, tabBaseBorder: { borderRadius: 29, borderWidth: 1, bottom: -3, left: -3, position: "absolute", right: -3, top: -3 }, tabRunner: { height: 4, position: "absolute", width: 4 }, tabRunnerCore: { borderRadius: 2.5, borderWidth: 0.5, height: 4, shadowOpacity: 0.13, shadowRadius: 2, width: 4 }, tabRunnerGlow: { borderRadius: 6, height: 11, left: -3.5, position: "absolute", top: -3.5, width: 11 } });
