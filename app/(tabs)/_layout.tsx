import { Tabs } from "expo-router";
import { I18nManager, Platform } from "react-native";
import type { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@/components/app-icon";
import { IsinTabBar } from "@/components/isin-tab-bar";
import { useAppContent } from "@/lib/app-content-provider";
import { useSchoolColors } from "@/lib/school-theme";

// حركة تبديل التبويبات: انزلاق قصير مع تلاشي وتكبير خفيف، ونابض يعطي إحساساً طبيعياً.
// الاتجاه يتبع ترتيب أزرار القائمة (معكوس في العربية) حتى تدخل الصفحة من جهة زرها.
const SLIDE = 38 * (I18nManager.isRTL ? -1 : 1);
const tabSceneInterpolator: NonNullable<BottomTabNavigationOptions["sceneStyleInterpolator"]> = ({ current }) => ({
  sceneStyle: {
    opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
    transform: [
      { translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-SLIDE, 0, SLIDE] }) },
      { scale: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.96, 1, 0.96] }) },
    ],
  },
});
const tabTransitionSpec: NonNullable<BottomTabNavigationOptions["transitionSpec"]> = {
  animation: "spring",
  config: { stiffness: 320, damping: 30, mass: 1, overshootClamping: true, restDisplacementThreshold: 0.01, restSpeedThreshold: 0.01 },
};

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
        sceneStyleInterpolator: tabSceneInterpolator,
        transitionSpec: tabTransitionSpec,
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
