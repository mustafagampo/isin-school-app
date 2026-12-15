import { createElement, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";
import { BackButton, EmptyState, SchoolHeader, schoolColors } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { getApiBaseUrl } from "@/constants/oauth";
import { schoolServiceKeyForUrl } from "@/lib/school-services";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";

export default function EmbeddedWebScreen() {
  const { title = "خدمة المدرسة", url } = useLocalSearchParams<{ title?: string; url?: string }>();
  const [failed, setFailed] = useState(false);
  const colors = useSchoolColors();
  const styles = useSchoolStyles(baseStyles);
  const validUrl = typeof url === "string" && /^https:\/\//i.test(url);
  const serviceKey = validUrl ? schoolServiceKeyForUrl(url) : null;
  const embeddedUrl = serviceKey ? `${getApiBaseUrl()}/api/school-page?service=${serviceKey}` : url;

  if (!validUrl || failed) return <ScreenContainer className="px-4"><SchoolHeader title={title} subtitle="خدمة المدرسة" action={<BackButton />} /><EmptyState title="تعذر فتح الصفحة" text="تحقق من اتصال الإنترنت ثم حاول مرة أخرى." /></ScreenContainer>;
  if (Platform.OS === "web") return <ScreenContainer className="px-4"><SchoolHeader title={title} subtitle="داخل تطبيق مدرسة إيسن" action={<BackButton />} /><View style={styles.webFrame}>{createElement("iframe", { src: embeddedUrl, title, style: styles.iframe, onError: () => setFailed(true) })}</View></ScreenContainer>;
  return <ScreenContainer className="px-4"><SchoolHeader title={title} subtitle="داخل تطبيق مدرسة إيسن" action={<BackButton />} /><View style={styles.webFrame}><WebView source={{ uri: url }} startInLoadingState onError={() => setFailed(true)} renderLoading={() => <View style={styles.loading}><ActivityIndicator size="small" color={colors.gold} /><Text style={styles.loadingText}>جاري تحميل الصفحة...</Text></View>} style={styles.web} /></View></ScreenContainer>;
}

const baseStyles = StyleSheet.create({ webFrame: { backgroundColor: schoolColors.white, borderColor: schoolColors.border, borderRadius: 20, borderWidth: 1, flex: 1, marginBottom: 14, overflow: "hidden" }, web: { flex: 1 }, iframe: { borderWidth: 0, flex: 1, height: "100%" as unknown as number, width: "100%" as unknown as number }, loading: { alignItems: "center", backgroundColor: schoolColors.navy, flex: 1, gap: 10, justifyContent: "center" }, loadingText: { color: "#F6FAFF", fontSize: 13, fontWeight: "800" } });
