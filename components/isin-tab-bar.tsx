import { useResponsive } from "@/lib/responsive";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSchoolColors } from "@/lib/school-theme";

type ItemProps = { focused: boolean; label: string; renderIcon: (color: string) => React.ReactNode; onPress: () => void; onLongPress: () => void; accessibilityLabel?: string; active: string; inactive: string; ink: string };

function TabItem({ focused, label, renderIcon, onPress, onLongPress, accessibilityLabel, active, inactive, ink }: ItemProps) {
  const progress = useSharedValue(focused ? 1 : 0);
  const bounce = useSharedValue(1);

  useEffect(() => {
    progress.value = withTiming(focused ? 1 : 0, { duration: 260 });
    if (focused) bounce.value = withSequence(withTiming(0.82, { duration: 90 }), withSpring(1, { damping: 7, stiffness: 190 }));
  }, [bounce, focused, progress]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -3 * progress.value }, { scale: (1 + 0.14 * progress.value) * bounce.value }] }));
  const labelStyle = useAnimatedStyle(() => ({ color: interpolateColor(progress.value, [0, 1], [inactive, ink]), opacity: 0.78 + 0.22 * progress.value, transform: [{ translateY: -2 * progress.value }] }));
  // لون الأيقونة نفسه ينتقل تدريجياً من الرمادي إلى الذهبي عبر طبقتين متراكبتين.
  const baseIcon = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  const activeIcon = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <Pressable accessibilityRole="tab" accessibilityState={focused ? { selected: true } : {}} accessibilityLabel={accessibilityLabel} onPress={onPress} onLongPress={onLongPress} android_ripple={{ borderless: true, color: `${active}22`, radius: 34 }} style={styles.item}>
      <Animated.View style={[styles.iconSlot, iconStyle]}>
        <Animated.View style={[styles.layer, baseIcon]}>{renderIcon(inactive)}</Animated.View>
        <Animated.View style={[styles.layer, activeIcon]}>{renderIcon(active)}</Animated.View>
      </Animated.View>
      <Animated.Text numberOfLines={1} style={[styles.label, labelStyle]}>{label}</Animated.Text>
    </Pressable>
  );
}

export function IsinTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors = useSchoolColors();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);
  const { width } = useResponsive();
  // على الشاشات الكبيرة يبقى الشريط بعرض مريح بالوسط بدل أن يمتد على كامل العرض.
  const barWidth = Math.min(width, 560);

  return (
    <View pointerEvents="box-none" style={[styles.shell, { bottom: 0, paddingBottom: bottomInset }, width > 600 && { left: (width - barWidth) / 2, right: (width - barWidth) / 2 }]}>
      <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: `${colors.border}B8` }]}>
        {state.routes.map((route, index) => {
          const options = descriptors[route.key].options;
          const focused = state.index === index;
          const label = typeof options.title === "string" ? options.title : route.name;
          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          return (
            <TabItem
              key={route.key}
              focused={focused}
              label={label}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              renderIcon={(color) => options.tabBarIcon?.({ focused, color, size: 25 })}
              onPress={onPress}
              onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
              active={colors.gold}
              inactive={colors.muted}
              ink={colors.ink}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { left: 0, minHeight: 76, paddingHorizontal: 16, position: "absolute", right: 0, zIndex: 20 },
  bar: { alignItems: "stretch", borderRadius: 34, borderWidth: 1, elevation: 12, flexDirection: "row", height: 68, paddingHorizontal: 8, shadowColor: "#000", shadowOffset: { height: 5, width: 0 }, shadowOpacity: 0.22, shadowRadius: 12 },
  item: { alignItems: "center", flex: 1, justifyContent: "center", minWidth: 0 },
  iconSlot: { alignItems: "center", height: 28, justifyContent: "center", width: 40 },
  layer: { alignItems: "center", height: 28, justifyContent: "center", position: "absolute", width: 40 },
  label: { fontSize: 10.5, fontWeight: "800", marginTop: 3, maxWidth: "100%", textAlign: "center" },
});
