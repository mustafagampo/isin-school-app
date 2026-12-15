import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSchoolColors } from "@/lib/school-theme";

export function IsinTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors = useSchoolColors();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <View pointerEvents="box-none" style={[styles.shell, { bottom: 0, paddingBottom: bottomInset }]}>
      <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: `${colors.border}B8` }]}>
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          const options = descriptor.options;
          const focused = state.index === index;
          const iconColor = focused ? colors.gold : colors.ink;
          const labelColor = colors.ink;
          const label = typeof options.title === "string" ? options.title : route.name;
          const icon = options.tabBarIcon?.({ focused, color: iconColor, size: 22 });
          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          const onLongPress = () => navigation.emit({ type: "tabLongPress", target: route.key });

          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={styles.iconSlot}>
                <View style={styles.iconContent}>{icon}</View>
                <View style={[styles.activeLine, { backgroundColor: colors.gold, opacity: focused ? 1 : 0 }]} />
              </View>
              <Text numberOfLines={1} style={[styles.label, { color: labelColor }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    left: 0,
    minHeight: 76,
    paddingHorizontal: 16,
    position: "absolute",
    right: 0,
    zIndex: 20,
  },
  bar: {
    alignItems: "stretch",
    borderRadius: 34,
    borderWidth: 1,
    elevation: 12,
    flexDirection: "row",
    height: 66,
    overflow: "visible",
    paddingHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { height: 5, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  item: {
    alignItems: "center",
    flex: 1,
    justifyContent: "flex-end",
    minWidth: 0,
    paddingBottom: 6,
  },
  iconSlot: {
    alignItems: "center",
    height: 40,
    justifyContent: "flex-end",
    marginBottom: 2,
    overflow: "visible",
    width: 60,
  },
  iconContent: {
    alignItems: "center",
    height: 28,
    justifyContent: "center",
    width: 48,
  },
  activeLine: {
    borderRadius: 3,
    height: 3,
    marginTop: 3,
    width: 23,
  },
  label: {
    fontSize: 10,
    fontWeight: "800",
    maxWidth: "100%",
    textAlign: "center",
  },
  pressed: {
    opacity: 0.74,
    transform: [{ scale: 0.97 }],
  },
});
