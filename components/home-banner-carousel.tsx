import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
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

export function HomeBannerCarousel({ content }: { content: EditableAppContent }) {
  const router = useRouter();
  const colors = useSchoolColors();
  const styles = useSchoolStyles(baseStyles);
  const listRef = useRef<FlatList<Banner>>(null);
  const { width: viewportWidth } = useWindowDimensions();
  const itemWidth = Math.max(viewportWidth - 32, 280);
  const bannerHeight = Math.round(itemWidth * 7 / 16);
  const banners = useMemo(() => getBanners(content), [content]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => { setActiveIndex(0); listRef.current?.scrollToOffset({ offset: 0, animated: false }); }, [banners.length]);
  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % banners.length;
        listRef.current?.scrollToOffset({ offset: next * itemWidth, animated: true });
        return next;
      });
    }, 5600);
    return () => clearInterval(timer);
  }, [banners.length, itemWidth]);

  if (!banners.length) return null;
  return <View style={[styles.wrap, { height: bannerHeight + 13 }]}><FlatList ref={listRef} data={banners} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ alignSelf: "center", width: itemWidth }} contentContainerStyle={{ width: itemWidth * banners.length }} keyExtractor={(item) => item.id} getItemLayout={(_, index) => ({ length: itemWidth, offset: itemWidth * index, index })} onMomentumScrollEnd={(event) => setActiveIndex(Math.round(event.nativeEvent.contentOffset.x / itemWidth))} renderItem={({ item }) => {
    const canOpen = item.route.startsWith("/") && !item.route.startsWith("//");
    const hasText = Boolean(item.title || item.subtitle);
    return <View style={{ width: itemWidth }}><Pressable accessibilityRole={canOpen ? "button" : undefined} accessibilityLabel={item.title || "بنر مدرسة إيسن"} disabled={!canOpen} onPress={() => canOpen && router.push(item.route as never)} style={({ pressed }) => [styles.banner, { height: bannerHeight }, pressed && canOpen && styles.pressed]}><Image source={item.imageUrl} contentFit="cover" cachePolicy="memory-disk" transition={240} style={StyleSheet.absoluteFill} />{hasText ? <View style={styles.copy}><View style={styles.badge}><MaterialIcons name="auto-stories" size={14} color={colors.gold} /><Text style={[styles.badgeText, { color: colors.imageText }]}>مدرسة إيسن</Text></View>{item.title ? <Text numberOfLines={2} style={[styles.title, { color: colors.imageText }]}>{item.title}</Text> : null}{item.subtitle ? <Text numberOfLines={2} style={[styles.subtitle, { color: colors.imageText }]}>{item.subtitle}</Text> : null}</View> : null}</Pressable></View>;
  }} />{banners.length > 1 ? <View style={styles.dots}>{banners.map((banner, index) => <View key={banner.id} style={[styles.dot, index === activeIndex && styles.dotActive]} />)}</View> : null}</View>;
}

const baseStyles = StyleSheet.create({ wrap: { marginTop: 14 }, banner: { backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 25, borderWidth: 1, overflow: "hidden" }, copy: { backgroundColor: "rgba(2,12,27,0.58)", borderRadius: 14, bottom: 11, paddingHorizontal: 12, paddingVertical: 7, position: "absolute", right: 11, width: "84%" }, badge: { alignItems: "center", alignSelf: "flex-end", flexDirection: "row", gap: 5, paddingHorizontal: 2, paddingVertical: 2 }, badgeText: { fontSize: 10, fontWeight: "800", textShadowColor: "rgba(0,0,0,0.72)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }, title: { fontSize: 19, fontWeight: "900", lineHeight: 25, marginTop: 5, textAlign: "left", textShadowColor: "rgba(0,0,0,0.76)", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 }, subtitle: { fontSize: 11, lineHeight: 16, marginTop: 2, textAlign: "left", textShadowColor: "rgba(0,0,0,0.75)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }, dots: { alignItems: "center", alignSelf: "center", flexDirection: "row", gap: 5, marginTop: 7 }, dot: { backgroundColor: "#5D728B", borderRadius: 4, height: 5, width: 5 }, dotActive: { backgroundColor: schoolColors.gold, width: 17 }, pressed: { opacity: 0.86 } });
