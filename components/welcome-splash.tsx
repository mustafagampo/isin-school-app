import { useEffect, useMemo } from "react";
import { Image, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSchoolColors } from "@/lib/school-theme";
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from "react-native-svg";

const GOLD = "#F2C14E";
const NAVY = "#061A32";
const SPLASH_DURATION = 4200;

function Ring({ delay, size }: { delay: number; size: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2600, easing: Easing.out(Easing.quad) }), -1, false));
  }, [delay, p]);
  const style = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - p.value), transform: [{ scale: 0.45 + p.value * 1.9 }] }));
  return <Animated.View pointerEvents="none" style={[{ borderColor: GOLD, borderRadius: size / 2, borderWidth: 1.5, height: size, position: "absolute", width: size }, style]} />;
}

function Particle({ x, y, size, delay, rise }: { x: number; y: number; size: number; delay: number; rise: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 3200 + rise * 8, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [delay, p, rise]);
  const style = useAnimatedStyle(() => ({ opacity: 0.15 + p.value * 0.6, transform: [{ translateY: -p.value * rise }] }));
  return <Animated.View pointerEvents="none" style={[{ backgroundColor: GOLD, borderRadius: size, height: size, left: x, position: "absolute", top: y, width: size }, style]} />;
}

export function WelcomeSplash({ onFinish }: { onFinish: () => void }) {
  const { width, height } = useWindowDimensions();
  const colors = useSchoolColors();
  const container = useSharedValue(0);
  const logoScale = useSharedValue(0.3);
  const logoOpacity = useSharedValue(0);
  const spin = useSharedValue(0);
  const pulse = useSharedValue(0);
  const title = useSharedValue(0);
  const subtitle = useSharedValue(0);
  const line = useSharedValue(0);
  const footer = useSharedValue(0);
  const progress = useSharedValue(0);

  const particles = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ id: i, x: ((i * 97) % 100) / 100 * width, y: height * 0.25 + ((i * 53) % 100) / 100 * height * 0.6, size: 3 + (i % 3) * 1.5, delay: i * 140, rise: 40 + (i % 5) * 22 })), [width, height]);

  useEffect(() => {
    container.value = withTiming(1, { duration: 350 });
    logoOpacity.value = withDelay(150, withTiming(1, { duration: 500 }));
    logoScale.value = withDelay(150, withSpring(1, { damping: 9, stiffness: 90, mass: 0.9 }));
    spin.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.linear }), -1, false);
    pulse.value = withRepeat(withSequence(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) })), -1, false);
    title.value = withDelay(900, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
    line.value = withDelay(1300, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
    subtitle.value = withDelay(1550, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
    footer.value = withDelay(2000, withTiming(1, { duration: 600 }));
    progress.value = withTiming(1, { duration: SPLASH_DURATION - 450, easing: Easing.inOut(Easing.cubic) });
    const t = setTimeout(() => {
      container.value = withTiming(2, { duration: 450, easing: Easing.in(Easing.quad) }, (finished) => { if (finished) runOnJS(onFinish)(); });
    }, SPLASH_DURATION - 450);
    return () => clearTimeout(t);
  }, [container, footer, line, logoOpacity, logoScale, onFinish, progress, pulse, spin, subtitle, title]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: container.value <= 1 ? container.value : 2 - container.value, transform: [{ scale: container.value <= 1 ? 1 : 1 + (container.value - 1) * 0.06 }] }));
  const logoStyle = useAnimatedStyle(() => ({ opacity: logoOpacity.value, transform: [{ scale: logoScale.value }] }));
  const orbitStyle = useAnimatedStyle(() => ({ opacity: logoOpacity.value, transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.2 + pulse.value * 0.3, transform: [{ scale: 0.9 + pulse.value * 0.25 }] }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: title.value, transform: [{ translateY: (1 - title.value) * 22 }] }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitle.value, transform: [{ translateY: (1 - subtitle.value) * 16 }] }));
  const lineStyle = useAnimatedStyle(() => ({ opacity: line.value, width: 8 + line.value * 92 }));
  const footerStyle = useAnimatedStyle(() => ({ opacity: footer.value, transform: [{ translateY: (1 - footer.value) * 10 }] }));
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="bg" cx="50%" cy="42%" r="75%">
            <Stop offset="0" stopColor="#12395F" stopOpacity="1" />
            <Stop offset="0.55" stopColor="#0A2342" stopOpacity="1" />
            <Stop offset="1" stopColor={NAVY} stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#bg)" />
      </Svg>
      {particles.map((p) => <Particle key={p.id} x={p.x} y={p.y} size={p.size} delay={p.delay} rise={p.rise} />)}
      <View style={styles.center}>
        <View style={styles.logoStage}>
          <Ring delay={0} size={170} />
          <Ring delay={870} size={170} />
          <Ring delay={1740} size={170} />
          <Animated.View style={[styles.glow, glowStyle]} />
          <Animated.View style={[styles.orbit, orbitStyle]}>
            <Svg width={190} height={190}>
              <Circle cx={95} cy={95} r={92} stroke={GOLD} strokeWidth={1.6} strokeDasharray="2 12" strokeLinecap="round" fill="none" opacity={0.85} />
              <Circle cx={95} cy={3} r={4.5} fill={GOLD} />
            </Svg>
          </Animated.View>
          <Animated.View style={logoStyle}>
            <Image source={require("../assets/images/logo-transparent.png")} resizeMode="contain" style={styles.logo} accessibilityLabel="شعار مدرسة إيسن" />
          </Animated.View>
        </View>
        <Animated.Text style={[styles.title, { color: colors.imageText }, titleStyle]}>مدرسة إيسن</Animated.Text>
        <Animated.View style={[styles.line, lineStyle]} />
        <Animated.Text style={[styles.subtitle, subtitleStyle]}>الابتدائية</Animated.Text>
      </View>
      <Animated.View style={[styles.footer, footerStyle]}>
        <View style={styles.track}><Animated.View style={[styles.fill, barStyle]} /></View>
        <Text style={styles.footerText}>صُمم بواسطة شركة سومر تك</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, alignItems: "center", backgroundColor: NAVY, justifyContent: "center", overflow: "hidden", zIndex: 999 },
  center: { alignItems: "center", justifyContent: "center", marginTop: -30 },
  logoStage: { alignItems: "center", height: 200, justifyContent: "center", width: 200 },
  glow: { backgroundColor: GOLD, borderRadius: 100, height: 150, position: "absolute", width: 150 },
  orbit: { position: "absolute" },
  logo: { height: 128, width: 128 },
  title: { color: "#FFFFFF", fontSize: 32, fontWeight: "900", marginTop: 22, textAlign: "center" },
  line: { backgroundColor: GOLD, borderRadius: 3, height: 3, marginVertical: 10 },
  subtitle: { color: GOLD, fontSize: 17, fontWeight: "700", letterSpacing: 1, textAlign: "center" },
  footer: { alignItems: "center", bottom: 48, position: "absolute", width: "100%" },
  track: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 3, height: 3, marginBottom: 14, overflow: "hidden", width: 120 },
  fill: { backgroundColor: GOLD, height: 3 },
  footerText: { color: "#9FB3C8", fontSize: 12, fontWeight: "700", textAlign: "center" },
});
