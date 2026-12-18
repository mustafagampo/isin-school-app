// Load environment variables with proper priority (system > .env)
import "./scripts/load-env.js";
import fs from "node:fs";
import type { ExpoConfig } from "expo/config";

// Bundle ID format: space.manus.<project_name_dots>.<timestamp>
// e.g., "my-app" created at 2024-01-15 10:30:45 -> "space.manus.my.app.t20240115103045"
// Bundle ID can only contain letters, numbers, and dots
// Android requires each dot-separated segment to start with a letter
const rawBundleId = "com.app.isinschoolapp";
const bundleId =
  rawBundleId
    .replace(/[-_]/g, ".") // Replace hyphens/underscores with dots
    .replace(/[^a-zA-Z0-9.]/g, "") // Remove invalid chars
    .replace(/\.+/g, ".") // Collapse consecutive dots
    .replace(/^\.+|\.+$/g, "") // Trim leading/trailing dots
    .toLowerCase()
    .split(".")
    .map((segment) => {
      // Android requires each segment to start with a letter
      // Prefix with 'x' if segment starts with a digit
      return /^[a-zA-Z]/.test(segment) ? segment : "x" + segment;
    })
    .join(".") || "space.manus.app";
// Extract timestamp from bundle ID and prefix with "manus" for deep link scheme
// e.g., "space.manus.my.app.t20240115103045" -> "manus20240115103045"
const timestamp = bundleId.split(".").pop()?.replace(/^t/, "") ?? "";
const schemeFromBundleId = `manus${timestamp}`;

const env = {
  // App branding - update these values directly (do not use env vars)
  appName: "مدرسة إيسن",
  appSlug: "isin-school-app",
  // S3 URL of the app logo - set this to the URL returned by generate_image when creating custom logo
  // Leave empty to use the default icon from assets/images/icon.png
  logoUrl: "/manus-storage/isin-school-icon_20fb5163.png",
  scheme: schemeFromBundleId,
  iosBundleId: bundleId,
  androidPackage: bundleId,
};

// الإشعارات على أندرويد تحتاج ملف Firebase (google-services.json) ومعرّف مشروع Expo.
const googleServicesFile = fs.existsSync("./google-services.json") ? "./google-services.json" : undefined;
const easProjectId = (process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? "6a004438-bc3f-4f2f-8f79-d1c47b8cbf6e").trim();

const config: ExpoConfig = {
  name: env.appName,
  slug: env.appSlug,
  version: "1.0.0",
  ...(easProjectId ? { extra: { eas: { projectId: easProjectId } } } : {}),
  runtimeVersion: { policy: "appVersion" },
  orientation: "default",
  icon: "./assets/images/icon.png",
  scheme: env.scheme,
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: env.iosBundleId,
    "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false
      }
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: env.androidPackage,
    ...(googleServicesFile ? { googleServicesFile } : {}),
    // يزيد تلقائياً مع كل بناء على GitHub حتى يُعامل كل بناء كتحديث أحدث للنسخة المثبتة.
    versionCode: Number.parseInt(process.env.ANDROID_VERSION_CODE ?? "1", 10) || 1,
    permissions: ["POST_NOTIFICATIONS", "CAMERA", "WRITE_EXTERNAL_STORAGE", "REQUEST_INSTALL_PACKAGES"],
    blockedPermissions: ["android.permission.RECORD_AUDIO"],
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [
          {
            scheme: env.scheme,
            host: "*",
          },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-asset",
    "expo-font",
    "expo-web-browser",
    [
      "expo-image-picker",
      {
        photosPermission: "السماح لتطبيق مدرسة إيسن بالوصول إلى الصور لاختيار الصورة الشخصية للتلميذ.",
        cameraPermission: "السماح لتطبيق مدرسة إيسن باستخدام الكاميرا لالتقاط الصورة الشخصية للتلميذ.",
      },
    ],
    [
      "expo-media-library",
      {
        photosPermission: "السماح لتطبيق مدرسة إيسن بالوصول إلى الصور عند الحاجة.",
        savePhotosPermission: "السماح لتطبيق مدرسة إيسن بحفظ صور المعرض في هاتفك.",
        granularPermissions: ["photo"],
      },
    ],
    [
      "expo-notifications",
      {
        color: "#1E5BB8",
        defaultChannel: "school-news",
        sounds: ["./assets/sounds/school_notification.wav"],
      },
    ],
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#ffffff",
        dark: {
          backgroundColor: "#000000",
        },
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          // x86_64 لتعمل على لابتوب أندرويد (Chromebook) والمحاكيات، مع المعالجات 32 و64 بت للهواتف.
          buildArchs: ["armeabi-v7a", "arm64-v8a", "x86_64"],
          minSdkVersion: 24,
          compileSdkVersion: 36,
          targetSdkVersion: 36,
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
