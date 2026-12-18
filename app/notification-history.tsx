import { Image } from "expo-image";
import { useAuth } from "@/hooks/use-auth";
import { BackButton, EmptyState, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useSchoolColors } from "@/lib/school-theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";

const CLEARED_KEY = "isin-notification-log-cleared-at";

export default function NotificationHistoryScreen() {
  const { user, loading } = useAuth();
  const logs = trpc.appContent.notificationLog.useQuery(undefined, { enabled: user?.email?.trim().toLowerCase() === "mememood@gmail.com" });
  const themeColors = useSchoolColors();
  const [clearedAt, setClearedAt] = useState(0);
  useEffect(() => { AsyncStorage.getItem(CLEARED_KEY).then((value) => setClearedAt(Number(value) || 0)).catch(() => undefined); }, []);
  const visible = (logs.data ?? []).filter((log) => new Date(log.sentAt).getTime() > clearedAt);
  const clearAll = () => Alert.alert("مسح السجل", "هل تريد مسح كل الإشعارات السابقة من هذا السجل؟", [{ text: "إلغاء", style: "cancel" }, { text: "مسح الكل", style: "destructive", onPress: () => { const now = Date.now(); setClearedAt(now); AsyncStorage.setItem(CLEARED_KEY, String(now)).catch(() => undefined); } }]);
  const authorized = user?.email?.trim().toLowerCase() === "mememood@gmail.com";

  if (loading) return <ScreenContainer className="px-4"><EmptyState loading title="جارٍ التحقق" text="يتم التحقق من صلاحية الحساب." /></ScreenContainer>;
  if (!authorized) return <ScreenContainer className="px-4"><SchoolHeader title="سجل الإشعارات" subtitle="لوحة Admin" action={<BackButton />} /><EmptyState title="غير مصرح" text="يجب تسجيل الدخول بحساب Admin المصرح به." /></ScreenContainer>;

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}><SchoolHeader title="سجل الإشعارات" subtitle="الإشعارات المرسلة مسبقًا" action={<BackButton />} />{visible.length ? <Pressable accessibilityRole="button" onPress={clearAll} style={({ pressed }) => [styles.clearButton, pressed && { opacity: 0.7 }]}><MaterialIcons name="delete-sweep" size={19} color={themeColors.red} /><Text style={styles.clearText}>مسح كل الإشعارات السابقة</Text></Pressable> : null}{logs.isLoading ? <EmptyState loading title="جاري تحميل السجل" text="يتم جلب تفاصيل الإشعارات." /> : visible.length ? visible.map((log) => <SectionCard key={log.id} style={styles.card}><View style={styles.cardHeader}><Text style={styles.source}>{log.source === "automatic" ? "إشعار تلقائي" : "إرسال من Admin"}</Text><Text style={styles.date}>{formatDate(log.sentAt)}</Text></View><Text style={styles.body}>{log.body}</Text>{log.imageUrl ? <Image source={log.imageUrl} contentFit="cover" style={styles.image} /> : null}<View style={styles.meta}><Text style={styles.metaText}>الأجهزة: {log.total}</Text><Text style={styles.metaText}>تم القبول: {log.accepted}</Text><Text style={[styles.metaText, log.failed ? styles.failed : null]}>فشل: {log.failed}</Text></View><Text numberOfLines={1} style={styles.route}>الرابط: {log.url}</Text></SectionCard>) : <EmptyState title="لا يوجد سجل إشعارات" text="ستظهر هنا تفاصيل الإشعارات بعد إرسالها." />}</ScrollView></ScreenContainer>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("ar-IQ", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

const styles = StyleSheet.create({ content: { gap: 12, paddingBottom: 60, paddingTop: 14 }, clearButton: { alignItems: "center", alignSelf: "flex-start", borderColor: schoolColors.red, borderRadius: 14, borderWidth: 1, flexDirection: "row", gap: 7, minHeight: 44, paddingHorizontal: 14 }, clearText: { color: schoolColors.red, fontSize: 12, fontWeight: "900" }, card: { gap: 10, padding: 15 }, cardHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" }, source: { color: schoolColors.gold, fontSize: 12, fontWeight: "900" }, date: { color: schoolColors.muted, fontSize: 10 }, body: { color: schoolColors.white, fontSize: 14, fontWeight: "800", lineHeight: 22, textAlign: "left" }, image: { borderRadius: 12, height: 130, width: "100%" }, meta: { flexDirection: "row-reverse", gap: 12 }, metaText: { color: schoolColors.muted, fontSize: 10, fontWeight: "700" }, failed: { color: schoolColors.red }, route: { color: schoolColors.muted, fontSize: 10, textAlign: "left" } });
