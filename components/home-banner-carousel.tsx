import { useResponsive } from "@/lib/responsive";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { I18nManager, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Image } from "expo-image";
import { MaterialIcons } from "@/components/app-icon";
import { useRouter } from "expo-router";
import { schoolColors } from "@/components/school-ui";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";
import { appStorageUrl } from "@/lib/storage-url-client";
import type { EditableAppContent } from "@/shared/app-content";

type Banner = { id: string; imageUrl: string; title: string; subtitle: string; route: string };

function getBanners(content: EditableAppContent): Banner[] {
  return [1, 2, 3].flatMap((number) => {
    const key = `banner${number}` as const;
    const imageUrl = content[`${key}ImageUrl` as keyof EditableAppContent].trim();
    const title = content[`${key}Title` as keyof EditableAppContent].trim();
    const subtitle = content[`${key}Subtitle` as keyof EditableAppContent].trim();
    const route = content[`${key}Route` as keyof EditableAppContent].trim();
    return imageUrl ? [{ id: key, imageUrl: appStorageUrl(imageUrl), title, subtitle, route }] : [];
  });
}

const MAX_IMAGE_RETRIES = 3;

function BannerSlide({ item, active, width, height, styles }: { item: Banner; active: boolean; width: number; height: number; styles: typeof baseStyles }) {
  const router = useRouter();
  const colors = useSchoolColors();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => { progress.value = withTiming(active ? 1 : 0, { duration: 520 }); }, [active, progress]);
  useEffect(() => { setAttempt(0); setFailed(false); }, [item.imageUrl]);
  const slideStyle = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ scale: 1.04 - 0.04 * progress.value }] }));

  // إن تعذر تحميل الصورة (انقطاع شبكة مؤقت مثلاً) نعيد المحاولة تلقائياً بدل ترك البنر فارغاً.
  const onError = useCallback(() => {
    if (attempt < MAX_IMAGE_RETRIES) setTimeout(() => setAttempt((value) => value + 1), 1500 * (attempt + 1));
    else setFailed(true);
  }, [attempt]);

  const canOpen = item.route.startsWith("/") && !item.route.startsWith("//");
  const hasText = Boolean(item.title || item.subtitle);
  return (
    <Animated.View pointerEvents={active ? "auto" : "none"} style={[StyleSheet.absoluteFill, slideStyle]}>
      <Pressable accessibilityRole={canOpen ? "button" : undefined} accessibilityLabel={item.title || "بنر مدرسة إيسن"} disabled={!canOpen} onPress={() => canOpen && router.push(item.route as never)} style={({ pressed }) => [styles.banner, { height, width }, pressed && canOpen && styles.pressed]}>
        {failed ? (
          <View style={[StyleSheet.absoluteFill, styles.fallback]}><Image source={require("../assets/images/logo-transparent.png")} contentFit="contain" style={styles.fallbackLogo} /></View>
        ) : (
          <Image key={attempt} source={item.imageUrl} contentFit="cover" cachePolicy="memory-disk" transition={240} onError={onError} style={StyleSheet.absoluteFill} />
        )}
        {hasText ? <View style={styles.copy}><View style={styles.badge}><MaterialIcons name="auto-stories" size={14} color={colors.gold} /><Text style={[styles.badgeText, { color: colors.imageText }]}>مدرسة إيسن</Text></View>{item.title ? <Text numberOfLines={2} style={[styles.title, { color: colors.imageText }]}>{item.title}</Text> : null}{item.subtitle ? <Text numberOfLines={2} style={[styles.subtitle, { color: colors.imageText }]}>{item.subtitle}</Text> : null}</View> : null}
      </Pressable>
    </Animated.View>
  );
}

/**
 * عرض البنرات: كل البنرات مرسومة فوق بعضها والظاهر منها واحد بتلاشٍ ناعم.
 * لا يعتمد على تمرير أفقي، فلا تتأثر بالاتجاه من اليمين لليسار ولا بإزاحات القائمة.
 */
export function HomeBannerCarousel({ content }: { content: EditableAppContent }) {
  const styles = useSchoolStyles(baseStyles);
  const { contentWidth, isLarge } = useResponsive();
  const itemWidth = Math.max(contentWidth - 32, 280);
  const bannerHeight = Math.round(isLarge ? Math.min(itemWidth * 7 / 16, 300) : itemWidth * 7 / 16);
  const banners = useMemo(() => getBanners(content), [content]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [restartTick, setRestartTick] = useState(0);
  const count = banners.length;
  const current = count ? Math.min(activeIndex, count - 1) : 0;

  const go = useCallback((step: number) => {
    setActiveIndex((value) => (count ? (Math.min(value, count - 1) + step + count) % count : 0));
    setRestartTick((value) => value + 1);
  }, [count]);

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => setActiveIndex((value) => (Math.min(value, count - 1) + 1) % count), 5600);
    return () => clearInterval(timer);
  }, [count, restartTick]);

  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) < 40) return;
      // في الاتجاه من اليمين لليسار يظهر البنر التالي عند سحب المحتوى لليمين.
      const forward = I18nManager.isRTL ? g.dx > 0 : g.dx < 0;
      go(forward ? 1 : -1);
    },
  }), [go]);

  if (!count) return null;
  return (
    <View style={styles.wrap}>
      <View {...pan.panHandlers} style={[styles.stage, { height: bannerHeight, width: itemWidth }]}>
        {banners.map((item, index) => <BannerSlide key={item.id} item={item} active={index === current} width={itemWidth} height={bannerHeight} styles={styles} />)}
      </View>
      {count > 1 ? <View style={styles.dots}>{banners.map((banner, index) => <View key={banner.id} style={[styles.dot, index === current && styles.dotActive]} />)}</View> : null}
    </View>
  );
}

const baseStyles = StyleSheet.create({ wrap: { alignItems: "center", marginTop: 14 }, stage: { alignSelf: "center", borderRadius: 25, overflow: "hidden" }, fallback: { alignItems: "center", backgroundColor: schoolColors.surface, justifyContent: "center" }, fallbackLogo: { height: "55%", opacity: 0.5, width: "40%" }, banner: { backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 25, borderWidth: 1, overflow: "hidden" }, copy: { backgroundColor: "rgba(2,12,27,0.58)", borderRadius: 14, bottom: 11, paddingHorizontal: 12, paddingVertical: 7, position: "absolute", right: 11, width: "84%" }, badge: { alignItems: "center", alignSelf: "flex-end", flexDirection: "row", gap: 5, paddingHorizontal: 2, paddingVertical: 2 }, badgeText: { fontSize: 10, fontWeight: "800", textShadowColor: "rgba(0,0,0,0.72)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }, title: { fontSize: 19, fontWeight: "900", lineHeight: 25, marginTop: 5, textAlign: "left", textShadowColor: "rgba(0,0,0,0.76)", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 }, subtitle: { fontSize: 11, lineHeight: 16, marginTop: 2, textAlign: "left", textShadowColor: "rgba(0,0,0,0.75)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }, dots: { alignItems: "center", alignSelf: "center", flexDirection: "row", gap: 5, marginTop: 7 }, dot: { backgroundColor: "#5D728B", borderRadius: 4, height: 5, width: 5 }, dotActive: { backgroundColor: schoolColors.gold, width: 17 }, pressed: { opacity: 0.86 } });
