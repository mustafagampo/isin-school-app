import "@/global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { Dimensions, I18nManager, Platform } from "react-native";
import { Image } from "expo-image";
import * as Notifications from "expo-notifications";
import * as ScreenOrientation from "expo-screen-orientation";
import "@/lib/_core/nativewind-pressable";
import { ThemeProvider, useThemeContext } from "@/lib/theme-provider";
import { useSchoolColors } from "@/lib/school-theme";
import { InteractionSettingsProvider } from "@/lib/interaction-settings-provider";
import { AppContentProvider } from "@/lib/app-content-provider";
import { NotificationPreferencesProvider } from "@/lib/notification-preferences";
import { ContentNotificationsProvider } from "@/lib/content-notifications-provider";
import { WelcomeSplash } from "@/components/welcome-splash";
import { Onboarding } from "@/components/onboarding";
import { PushRegistration } from "@/components/push-registration";
import { RequiredUpdateModal } from "@/components/required-update-modal";
import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import type { EdgeInsets, Metrics, Rect } from "react-native-safe-area-context";

import { trpc, createTRPCClient } from "@/lib/trpc";
import { initManusRuntime, subscribeSafeAreaInsets } from "@/lib/_core/manus-runtime";
import { preloadGalleryAlbums } from "@/lib/gallery-preload";

const DEFAULT_WEB_INSETS: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const DEFAULT_WEB_FRAME: Rect = { x: 0, y: 0, width: 0, height: 0 };
const isAdminDashboardRoute = Platform.OS === "web" && typeof window !== "undefined" && /^\/admin-dashboard\/?$/.test(window.location.pathname);

export const unstable_settings = {
  anchor: "(tabs)",
};

if (Platform.OS !== "web") {
  I18nManager.allowRTL(true);
  I18nManager.swapLeftAndRightInRTL(true);
  I18nManager.forceRTL(true);
}

if (Platform.OS === "web" && typeof document !== "undefined") {
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
}

function ThemedStatusBar() {
  const { colorScheme } = useThemeContext();
  return <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function useNotificationObserver() {
  const router = useRouter();
  useEffect(() => {
    if (Platform.OS === "web") return;
    const openContent = (notification: Notifications.Notification) => {
      const url = notification.request.content.data?.url;
      if (typeof url === "string" && url.startsWith("/")) router.push(url as never);
    };
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response?.notification) openContent(response.notification);
    }).catch(() => undefined);
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => openContent(response.notification));
    return () => subscription.remove();
  }, [router]);
}

/** الهواتف تبقى عمودية، والتابلت واللابتوب (الأصغر بعد فيه 600 فأكثر) تدور وتتغير حجمها بحرية. */
function useOrientationPolicy() {
  useEffect(() => {
    if (Platform.OS === "web") return;
    const { width, height } = Dimensions.get("window");
    if (Math.min(width, height) < 600) ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => undefined);
    else ScreenOrientation.unlockAsync().catch(() => undefined);
  }, []);
}

function GalleryPreloader() {
  const utils = trpc.useUtils();
  useEffect(() => {
    let active = true;
    void utils.school.albums.fetch().then((albums) => preloadGalleryAlbums({
      albums,
      fetchDetail: (id) => utils.school.albumDetail.fetch({ id }),
      prefetchImages: (urls) => Image.prefetch(urls, "disk"),
      shouldContinue: () => active,
      concurrency: 2,
      imageBatchSize: 6,
    })).catch(() => undefined);
    return () => { active = false; };
  }, [utils]);
  return null;
}

/** مكدس الصفحات: انزلاق جانبي باتجاه يناسب العربية (الصفحة الجديدة تدخل من اليسار)، وخلفية ثابتة تمنع الوميض. */
function AppStack({ children }: { children: React.ReactNode }) {
  const colors = useSchoolColors();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: I18nManager.isRTL ? "slide_from_left" : "slide_from_right",
        animationDuration: 300,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      {children}
    </Stack>
  );
}

export default function RootLayout() {
  useNotificationObserver();
  useOrientationPolicy();
  const [showWelcomeSplash, setShowWelcomeSplash] = useState(true);
  const hideWelcomeSplash = useCallback(() => setShowWelcomeSplash(false), []);
  const initialInsets = initialWindowMetrics?.insets ?? DEFAULT_WEB_INSETS;
  const initialFrame = initialWindowMetrics?.frame ?? DEFAULT_WEB_FRAME;

  const [insets, setInsets] = useState<EdgeInsets>(initialInsets);
  const [frame, setFrame] = useState<Rect>(initialFrame);

  // Initialize Manus runtime for cookie injection from parent container
  useEffect(() => {
    initManusRuntime();
  }, []);

  const handleSafeAreaUpdate = useCallback((metrics: Metrics) => {
    setInsets(metrics.insets);
    setFrame(metrics.frame);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const unsubscribe = subscribeSafeAreaInsets(handleSafeAreaUpdate);
    return () => unsubscribe();
  }, [handleSafeAreaUpdate]);

  // Create clients once and reuse them
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Disable automatic refetching on window focus for mobile
            refetchOnWindowFocus: false,
            // Retry failed requests once
            retry: 1,
          },
        },
      }),
  );
  const [trpcClient] = useState(() => createTRPCClient());

  // Ensure minimum 8px padding for top and bottom on mobile
  const providerInitialMetrics = useMemo(() => {
    const metrics = initialWindowMetrics ?? { insets: initialInsets, frame: initialFrame };
    return {
      ...metrics,
      insets: {
        ...metrics.insets,
        top: Math.max(metrics.insets.top, 16),
        bottom: Math.max(metrics.insets.bottom, 12),
      },
    };
  }, [initialInsets, initialFrame]);

  const content = (
    <GestureHandlerRootView style={{ direction: "rtl", flex: 1 }}>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <InteractionSettingsProvider>
          <AppContentProvider>
          <NotificationPreferencesProvider>
          <ContentNotificationsProvider>
          {!isAdminDashboardRoute ? <PushRegistration /> : null}
          {!isAdminDashboardRoute ? <RequiredUpdateModal /> : null}
          {!isAdminDashboardRoute ? <GalleryPreloader /> : null}
          {/* Default to hiding native headers so raw route segments don't appear (e.g. "(tabs)", "products/[id]"). */}
          {/* If a screen needs the native header, explicitly enable it and set a human title via Stack.Screen options. */}
          {/* in order for ios apps tab switching to work properly, use presentation: "fullScreenModal" for login page, whenever you decide to use presentation: "modal*/}
          <AppStack>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="register" />
            <Stack.Screen name="news/[id]" />
            <Stack.Screen name="gallery/[id]" />
            <Stack.Screen name="contact" />
            <Stack.Screen name="support" />
            <Stack.Screen name="jobs" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="admin" />
            <Stack.Screen name="web" />
            <Stack.Screen name="driver-registration" />
            <Stack.Screen name="bus-subscription" />
            <Stack.Screen name="student-transfer" />
            <Stack.Screen name="electronic-forms" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="about" />
            <Stack.Screen name="privacy" />
            <Stack.Screen name="terms" />
            <Stack.Screen name="app-control" />
            <Stack.Screen name="admin-dashboard" />
            <Stack.Screen name="notification-history" />
            <Stack.Screen name="social-moderation" />
            <Stack.Screen name="oauth/callback" />
          </AppStack>
          <ThemedStatusBar />
          {!isAdminDashboardRoute ? <Onboarding /> : null}
          {showWelcomeSplash && !isAdminDashboardRoute ? <WelcomeSplash onFinish={hideWelcomeSplash} /> : null}
          </ContentNotificationsProvider>
          </NotificationPreferencesProvider>
          </AppContentProvider>
          </InteractionSettingsProvider>
        </QueryClientProvider>
      </trpc.Provider>
    </GestureHandlerRootView>
  );

  const shouldOverrideSafeArea = Platform.OS === "web";

  if (shouldOverrideSafeArea) {
    return (
      <ThemeProvider>
        <SafeAreaProvider initialMetrics={providerInitialMetrics}>
          <SafeAreaFrameContext.Provider value={frame}>
            <SafeAreaInsetsContext.Provider value={insets}>
              {content}
            </SafeAreaInsetsContext.Provider>
          </SafeAreaFrameContext.Provider>
        </SafeAreaProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider initialMetrics={providerInitialMetrics}>{content}</SafeAreaProvider>
    </ThemeProvider>
  );
}
