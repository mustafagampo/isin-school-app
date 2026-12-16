import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@/components/app-icon";
import { IsinTabBar } from "@/components/isin-tab-bar";
import { useAppContent } from "@/lib/app-content-provider";
import { useSchoolColors } from "@/lib/school-theme";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { content } = useAppContent();
  const colors = useSchoolColors();
  const bottom = Platform.OS === "web" ? 8 : Math.max(insets.bottom, 8);

  return (
    <Tabs
      tabBar={(props) => <IsinTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "shift",
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.ink,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          bottom,
          height: 78 + bottom,
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: content.tabHomeLabel, tabBarIcon: ({ color, size }) => <MaterialIcons name="home" size={size} color={color} /> }} />
      <Tabs.Screen name="news" options={{ title: content.tabNewsLabel, tabBarIcon: ({ color, size }) => <MaterialIcons name="campaign" size={size} color={color} /> }} />
      <Tabs.Screen name="gallery" options={{ title: content.tabGalleryLabel, tabBarIcon: ({ color, size }) => <MaterialIcons name="photo-library" size={size} color={color} /> }} />
      <Tabs.Screen name="more" options={{ title: content.tabMoreLabel, tabBarIcon: ({ color, size }) => <MaterialIcons name="grid-view" size={size} color={color} /> }} />
    </Tabs>
  );
}
