import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, AppState, Linking, Platform, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from "react-native";
import Constants from "expo-constants";
import * as IntentLauncher from "expo-intent-launcher";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@/components/app-icon";
import { BackButton, SchoolHeader, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useInteractionSettings } from "@/lib/interaction-settings-provider";
import { useAppContent } from "@/lib/app-content-provider";
import { useContentNotifications } from "@/lib/content-notifications-provider";
import { useNotificationPreferences } from "@/lib/notification-preferences";
import { usePushStatus } from "@/lib/push-status";
import { isVersionOlder } from "@/lib/app-update";
import { DEFAULT_APK_URL, shareAppApk } from "@/lib/share-app";
import { useThemeContext, type ThemeChoice } from "@/lib/theme-provider";
import { useSchoolColors } from "@/lib/school-theme";

const ANDROID_PACKAGE = "com.app.isinschoolapp";
type PermissionState = "granted" | "denied" | "undetermined" | "unknown";
type UpdateStatus = "idle" | "checking" | "latest" | "available" | "error";

const THEME_OPTIONS: { key: ThemeChoice; label: string; icon: keyof typeof MaterialIcons.glyphMap }[] = [
  { key: "system", label: "حسب النظام", icon: "brightness-auto" },
  { key: "light", label: "فاتح", icon: "light-mode" },
  { key: "dark", label: "داكن", icon: "dark-mode" },
];

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useSchoolColors();
  const { settings, setSetting } = useInteractionSettings();
  const { content, refresh } = useAppContent();
  const { openUpdate } = useContentNotifications();
  const { preferences, setPreference } = useNotificationPreferences();
  const { themeChoice, setThemeChoice } = useThemeContext();
  const [permission, setPermission] = useState<PermissionState>("unknown");
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>("idle");
  const [sharing, setSharing] = useState(false);
  const [progress, setProgress] = useState(0);
  const installedVersion = Constants.nativeAppVersion ?? Constants.expoConfig?.version ?? "1.0.0";

  const readPermission = useCallback(async () => {
    if (Platform.OS === "web") return;
    try { setPermission((await Notifications.getPermissionsAsync()).status as PermissionState); } catch { setPermission("unknown"); }
  }, []);

  useEffect(() => {
    void readPermission();
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") void readPermission(); });
    return () => subscription.remove();
  }, [readPermission]);

  const openSystemNotificationSettings = async () => {
    try {
      if (Platform.OS === "android") {
        await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.APP_NOTIFICATION_SETTINGS, { extra: { "android.provider.extra.APP_PACKAGE": ANDROID_PACKAGE } });
      } else {
        await Linking.openSettings();
      }
    } catch {
      void Linking.openSettings();
    }
  };

  const enableNotifications = async () => {
    try {
      const result = await Notifications.requestPermissionsAsync();
      setPermission(result.status as PermissionState);
      if (result.status !== "granted") await openSystemNotificationSettings();
    } catch {
      await openSystemNotificationSettings();
    }
  };

  const checkForUpdate = async () => {
    setUpdateStatus("checking");
    try {
      const result = (await refresh()) as { data?: typeof content } | undefined;
      const fresh = result?.data ?? content;
      const latest = fresh.latestAppVersion?.trim() || fresh.minimumAppVersion.trim();
      const hasLink = Boolean(fresh.directDownloadUpdateUrl.trim() || fresh.googlePlayUpdateUrl.trim());
      if (fresh.updateEnabled !== "false" && latest && hasLink && isVersionOlder(installedVersion, latest)) {
        setUpdateStatus("available");
        openUpdate();
      } else {
        setUpdateStatus("latest");
      }
    } catch {
      setUpdateStatus("error");
    }
  };

  const shareApp = async () => {
    if (Platform.OS === "web") { Alert.alert("المشاركة متاحة على الهاتف", "افتح التطبيق على هاتف أندرويد لمشاركة ملف التثبيت."); return; }
    setSharing(true);
    setProgress(0);
    try {
      await shareAppApk(content.directDownloadUpdateUrl.trim() || DEFAULT_APK_URL, setProgress);
    } catch {
      Alert.alert("تعذرت المشاركة", "تحقق من اتصال الإنترنت ثم حاول مجدداً.");
    } finally {
      setSharing(false);
    }
  };

  const updateText = updateStatus === "checking" ? "جاري التحقق..." : updateStatus === "latest" ? "أنت تستخدم أحدث إصدار." : updateStatus === "available" ? "يتوفر إصدار أحدث." : updateStatus === "error" ? "تعذر التحقق، تأكد من الاتصال بالإنترنت." : "تحقق من توفر نسخة أحدث من التطبيق.";
  const updateColor = updateStatus === "latest" ? colors.green : updateStatus === "error" ? colors.red : colors.muted;
  const notificationsOn = permission === "granted";
  const pushStatus = usePushStatus();

  return (
    <ScreenContainer className="px-4">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SchoolHeader title={content.settingsHeaderTitle} subtitle={content.settingsHeaderSubtitle} action={<BackButton />} />

        <GroupLabel text="الإشعارات" />
        <SectionCard style={styles.card}>
          <View style={styles.statusRow}>
            <View style={[styles.icon, { backgroundColor: notificationsOn ? `${colors.green}26` : `${colors.red}26` }]}><MaterialIcons name={notificationsOn ? "notifications-active" : "notifications-off"} size={22} color={notificationsOn ? colors.green : colors.red} /></View>
            <View style={styles.copy}>
              <Text style={[styles.title, { color: colors.ink }]}>{notificationsOn ? "الإشعارات مفعّلة" : "الإشعارات متوقفة على جهازك"}</Text>
              <Text style={[styles.text, { color: colors.muted }]}>{notificationsOn ? "تصلك أخبار المدرسة وتنبيهاتها على هذا الجهاز." : "فعّلها حتى تصلك أخبار المدرسة وتنبيهاتها المهمة."}</Text>
            </View>
          </View>
          {pushStatus.state === "error" ? <Text style={[styles.text, { color: colors.red }]}>{`تعذر ربط هذا الهاتف بإشعارات المدرسة: ${pushStatus.reason}`}</Text> : pushStatus.state === "ok" ? <Text style={[styles.text, { color: colors.green }]}>هذا الهاتف مرتبط بإشعارات المدرسة.</Text> : null}
          {pushStatus.token ? <SmallButton label="مشاركة رمز الجهاز (للفحص)" icon="share" onPress={() => void Share.share({ message: pushStatus.token ?? "" })} /> : null}
          <View style={styles.buttonRow}>
            {!notificationsOn && permission !== "unknown" ? <SmallButton label="تفعيل الإشعارات" icon="notifications" onPress={() => void enableNotifications()} primary /> : null}
            <SmallButton label="إعدادات إشعارات النظام" icon="settings" onPress={() => void openSystemNotificationSettings()} />
          </View>
        </SectionCard>
        <SectionCard style={styles.card}>
          <ToggleRow icon="campaign" title="الأخبار والإعلانات" text="عرض أخبار المدرسة الجديدة في مركز الإشعارات." value={preferences.news} onChange={(value) => setPreference("news", value)} />
          <Divider />
          <ToggleRow icon="photo-library" title="المعرض" text="تنبيه عند إضافة ألبومات صور جديدة." value={preferences.gallery} onChange={(value) => setPreference("gallery", value)} />
          <Divider />
          <ToggleRow icon="system-update" title="تحديثات التطبيق" text="تنبيه عند توفر إصدار جديد (التحديثات الإلزامية تظهر دائماً)." value={preferences.update} onChange={(value) => setPreference("update", value)} />
        </SectionCard>

        <GroupLabel text="المظهر" />
        <SectionCard style={styles.card}>
          <View style={[styles.segment, { backgroundColor: colors.paleBlue }]}>
            {THEME_OPTIONS.map((option) => {
              const selected = themeChoice === option.key;
              return (
                <Pressable key={option.key} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => setThemeChoice(option.key)} style={[styles.segmentItem, selected && { backgroundColor: colors.surface, elevation: 2 }]}>
                  <MaterialIcons name={option.icon} size={20} color={selected ? colors.gold : colors.muted} />
                  <Text style={[styles.segmentText, { color: selected ? colors.ink : colors.muted }]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.hint, { color: colors.muted }]}>«حسب النظام» يتبع إعداد المظهر في هاتفك تلقائياً.</Text>
        </SectionCard>

        <GroupLabel text="التفاعل" />
        <SectionCard style={styles.card}>
          <ToggleRow icon="volume-up" title="صوت النقر" text="تشغيل نغمة قصيرة عند ضغط تبويب سفلي." value={settings.clickSoundEnabled} onChange={(value) => setSetting("clickSoundEnabled", value)} />
          <Divider />
          <ToggleRow icon="vibration" title="الاهتزاز اللمسي" text="استجابة خفيفة عند الضغط على تبويب سفلي." value={settings.hapticsEnabled} onChange={(value) => setSetting("hapticsEnabled", value)} />
        </SectionCard>

        <GroupLabel text="التطبيق والتحديثات" />
        <SectionCard style={styles.card}>
          <View style={styles.statusRow}>
            <View style={[styles.icon, { backgroundColor: colors.paleBlue }]}><MaterialIcons name="info-outline" size={22} color={colors.gold} /></View>
            <View style={styles.copy}>
              <Text style={[styles.title, { color: colors.ink }]}>إصدار التطبيق</Text>
              <Text style={[styles.text, { color: updateColor }]}>{updateText}</Text>
            </View>
            <Text style={[styles.version, { color: colors.gold }]}>{installedVersion}</Text>
          </View>
          <View style={styles.buttonRow}>
            <SmallButton label={updateStatus === "checking" ? "جاري التحقق..." : "التحقق من تحديث"} icon="refresh" onPress={() => void checkForUpdate()} disabled={updateStatus === "checking"} primary />
            <SmallButton label={sharing ? `جاري التجهيز ${Math.round(progress * 100)}%` : "مشاركة التطبيق"} icon="share" onPress={() => void shareApp()} disabled={sharing} loading={sharing} />
          </View>
          <Text style={[styles.hint, { color: colors.muted }]}>تُرسل نسخة التطبيق كملف APK إلى واتساب أو البلوتوث أو أي تطبيق آخر تختاره.</Text>
        </SectionCard>

        <GroupLabel text="حول" />
        <SectionCard style={styles.list}>
          <LinkRow icon="info" label="حول التطبيق" onPress={() => router.push("/about" as never)} divider />
          <LinkRow icon="privacy-tip" label="سياسة الخصوصية" onPress={() => router.push("/privacy" as never)} divider />
          <LinkRow icon="gavel" label="شروط الاستخدام" onPress={() => router.push("/terms" as never)} />
        </SectionCard>
      </ScrollView>
    </ScreenContainer>
  );
}

function GroupLabel({ text }: { text: string }) {
  const colors = useSchoolColors();
  return <Text style={[styles.group, { color: colors.muted }]}>{text}</Text>;
}

function Divider() {
  const colors = useSchoolColors();
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function ToggleRow({ icon, title, text, value, onChange }: { icon: keyof typeof MaterialIcons.glyphMap; title: string; text: string; value: boolean; onChange: (value: boolean) => void }) {
  const colors = useSchoolColors();
  return (
    <View style={styles.toggleRow}>
      <View style={[styles.icon, { backgroundColor: colors.paleBlue }]}><MaterialIcons name={icon} size={22} color={colors.gold} /></View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
        <Text style={[styles.text, { color: colors.muted }]}>{text}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.border, true: `${colors.gold}99` }} thumbColor={value ? colors.gold : colors.muted} />
    </View>
  );
}

function SmallButton({ label, icon, onPress, primary = false, disabled = false, loading = false }: { label: string; icon: keyof typeof MaterialIcons.glyphMap; onPress: () => void; primary?: boolean; disabled?: boolean; loading?: boolean }) {
  const colors = useSchoolColors();
  const fg = primary ? colors.onGold : colors.ink;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} android_ripple={{ color: "rgba(0,0,0,0.12)" }} style={({ pressed }) => [styles.smallButton, primary ? { backgroundColor: colors.goldFill } : { backgroundColor: colors.paleBlue, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth }, disabled && styles.disabled, pressed && styles.pressed]}>
      {loading ? <ActivityIndicator size="small" color={fg} /> : <MaterialIcons name={icon} size={18} color={fg} />}
      <Text numberOfLines={1} style={[styles.smallButtonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

function LinkRow({ icon, label, onPress, divider = false }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; onPress: () => void; divider?: boolean }) {
  const colors = useSchoolColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} android_ripple={{ color: `${colors.gold}22` }} style={[styles.linkRow, divider && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <View style={[styles.icon, { backgroundColor: colors.paleBlue }]}><MaterialIcons name={icon} size={21} color={colors.gold} /></View>
      <Text style={[styles.linkText, { color: colors.ink }]}>{label}</Text>
      <MaterialIcons name="chevron-left" size={22} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 46, paddingTop: 14 },
  group: { fontSize: 12, fontWeight: "800", marginTop: 8, textAlign: "left" },
  card: { gap: 12, padding: 14 },
  list: { padding: 0 },
  statusRow: { alignItems: "center", flexDirection: "row", gap: 12 },
  toggleRow: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 66 },
  icon: { alignItems: "center", borderRadius: 21, height: 42, justifyContent: "center", width: 42 },
  copy: { flex: 1 },
  title: { fontSize: 15, fontWeight: "900", textAlign: "left" },
  text: { fontSize: 11.5, lineHeight: 18, marginTop: 3, textAlign: "left" },
  version: { fontSize: 16, fontWeight: "900" },
  hint: { fontSize: 11, lineHeight: 17, textAlign: "left" },
  divider: { height: StyleSheet.hairlineWidth },
  buttonRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  smallButton: { alignItems: "center", borderRadius: 14, flexDirection: "row", flexGrow: 1, gap: 7, justifyContent: "center", minHeight: 46, overflow: "hidden", paddingHorizontal: 12 },
  smallButtonText: { fontSize: 13, fontWeight: "900" },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.88 },
  segment: { borderRadius: 16, flexDirection: "row", gap: 4, padding: 4 },
  segmentItem: { alignItems: "center", borderRadius: 12, flex: 1, gap: 4, justifyContent: "center", minHeight: 62 },
  segmentText: { fontSize: 12, fontWeight: "900" },
  linkRow: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 64, paddingHorizontal: 14 },
  linkText: { flex: 1, fontSize: 14, fontWeight: "800", textAlign: "left" },
});
