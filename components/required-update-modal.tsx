import * as Linking from "expo-linking";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { schoolColors } from "@/components/school-ui";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";
import { useContentNotifications, type AppUpdateInfo } from "@/lib/content-notifications-provider";

export function RequiredUpdateModal() {
  const styles = useSchoolStyles(baseStyles);
  const colors = useSchoolColors();
  const { update, updateModalVisible, dismissUpdate } = useContentNotifications();
  const [downloading, setDownloading] = useState(false);

  const openUpdate = async (currentUpdate: AppUpdateInfo, url: string, label: string) => {
    try {
      if (Platform.OS === "android" && label === "رابط التحميل المباشر") {
        setDownloading(true);
        const target = `${FileSystem.cacheDirectory ?? ""}isin-school-update.apk`;
        await FileSystem.deleteAsync(target, { idempotent: true });
        const download = await FileSystem.downloadAsync(url, target);
        const contentUri = await FileSystem.getContentUriAsync(download.uri);
        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", { data: contentUri, flags: 1, type: "application/vnd.android.package-archive" });
        return;
      }
      const supported = await Linking.canOpenURL(url);
      if (!supported) throw new Error("الرابط غير مدعوم على هذا الجهاز.");
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert("تعذر فتح رابط التحديث", error instanceof Error ? error.message : `تعذر فتح ${label} الآن.`);
    } finally {
      setDownloading(false);
    }
  };

  if (!update || !updateModalVisible) return null;
  return <Modal visible transparent animationType="fade" onRequestClose={update.required ? undefined : dismissUpdate} statusBarTranslucent><View style={styles.overlay}><View accessibilityRole="alert" style={styles.card}><View style={styles.icon}><MaterialIcons name="system-update-alt" size={44} color={colors.gold} /></View><Text style={styles.eyebrow}>{update.required ? "تحديث مطلوب" : "إصدار جديد متاح"}</Text><Text style={styles.title}>{update.title}</Text><Text style={styles.message}>{update.message}</Text><View style={styles.versionRow}><Text style={styles.versionLabel}>الإصدار الجديد: {update.version}</Text><Text style={styles.versionLabel}>{update.releaseNotes}</Text></View>{update.directUrl ? <Pressable accessibilityRole="button" disabled={downloading} onPress={() => void openUpdate(update, update.directUrl, "رابط التحميل المباشر")} style={({ pressed }) => [styles.directButton, (pressed || downloading) && styles.pressed]}><MaterialIcons name={downloading ? "downloading" : "download"} size={20} color={colors.gold} /><Text style={styles.directButtonText}>{downloading ? "جارٍ تنزيل وتثبيت التحديث..." : "تحديث الآن"}</Text></Pressable> : null}{update.storeUrl ? <Pressable accessibilityRole="button" disabled={downloading} onPress={() => void openUpdate(update, update.storeUrl, "متجر Google Play")} style={({ pressed }) => [styles.storeButton, (pressed || downloading) && styles.pressed]}><MaterialIcons name="shop" size={20} color={colors.onGold} /><Text style={styles.storeButtonText}>التحديث من متجر Google Play</Text></Pressable> : null}{!update.required ? <Pressable accessibilityRole="button" disabled={downloading} onPress={dismissUpdate} style={({ pressed }) => [styles.laterButton, pressed && styles.pressed]}><Text style={styles.laterButtonText}>لاحقًا</Text></Pressable> : null}</View></View></Modal>;
}

const baseStyles = StyleSheet.create({ overlay: { alignItems: "center", backgroundColor: "rgba(2,12,27,0.74)", flex: 1, justifyContent: "center", padding: 22 }, card: { alignItems: "stretch", backgroundColor: schoolColors.surface, borderColor: schoolColors.gold, borderRadius: 28, borderWidth: 1, gap: 11, maxWidth: 430, padding: 22, width: "100%" }, icon: { alignItems: "center", alignSelf: "center", backgroundColor: schoolColors.paleGold, borderRadius: 24, height: 66, justifyContent: "center", width: 66 }, eyebrow: { color: schoolColors.gold, fontSize: 11, fontWeight: "900", letterSpacing: 0.3, textAlign: "center" }, title: { color: schoolColors.ink, fontSize: 20, fontWeight: "900", lineHeight: 29, textAlign: "center" }, message: { color: schoolColors.muted, fontSize: 13, lineHeight: 22, textAlign: "center" }, versionRow: { backgroundColor: schoolColors.canvas, borderColor: schoolColors.border, borderRadius: 13, borderWidth: 1, gap: 3, marginTop: 2, padding: 11 }, versionLabel: { color: schoolColors.ink, fontSize: 11, fontWeight: "700", lineHeight: 18, textAlign: "center" }, storeButton: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 15, flexDirection: "row-reverse", gap: 8, justifyContent: "center", marginTop: 4, minHeight: 52, paddingHorizontal: 14 }, storeButtonText: { color: schoolColors.onGold, fontSize: 13, fontWeight: "900" }, directButton: { alignItems: "center", backgroundColor: schoolColors.canvas, borderColor: schoolColors.gold, borderRadius: 15, borderWidth: 1, flexDirection: "row-reverse", gap: 8, justifyContent: "center", minHeight: 52, paddingHorizontal: 14 }, directButtonText: { color: schoolColors.gold, fontSize: 13, fontWeight: "900" }, laterButton: { alignItems: "center", minHeight: 42, justifyContent: "center", paddingHorizontal: 14 }, laterButtonText: { color: schoolColors.muted, fontSize: 13, fontWeight: "800" }, pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] } });
