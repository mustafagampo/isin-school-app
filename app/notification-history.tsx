import { Image } from "expo-image";
import { useAuth } from "@/hooks/use-auth";
import { BackButton, EmptyState, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { StyleSheet, Text, View } from "react-native";

export default function NotificationHistoryScreen() {
  const { user, loading } = useAuth();
  const logs = trpc.appContent.notificationLog.useQuery(undefined, { enabled: user?.email?.trim().toLowerCase() === "mememood@gmail.com" });
  const authorized = user?.email?.trim().toLowerCase() === "mememood@gmail.com";

  if (loading) return <ScreenContainer className="px-4"><EmptyState loading title="جارٍ التحقق" text="يتم التحقق من صلاحية الحساب." /></ScreenContainer>;
  if (!authorized) return <ScreenContainer className="px-4"><SchoolHeader title="سجل الإشعارات" subtitle="لوحة Admin" action={<BackButton />} /><EmptyState title="غير مصرح" text="يجب تسجيل الدخول بحساب Admin المصرح به." /></ScreenContainer>;

  return <ScreenContainer className="px-4"><View style={styles.content}><SchoolHeader title="سجل الإشعارات" subtitle="الإشعارات المرسلة مسبقًا" action={<BackButton />} />{logs.isLoading ? <EmptyState loading title="جاري تحميل السجل" text="يتم جلب تفاصيل الإشعارات." /> : logs.data?.length ? logs.data.map((log) => <SectionCard key={log.id} style={styles.card}><View style={styles.cardHeader}><Text style={styles.source}>{log.source === "automatic" ? "إشعار تلقائي" : "إرسال من Admin"}</Text><Text style={styles.date}>{formatDate(log.sentAt)}</Text></View><Text style={styles.body}>{log.body}</Text>{log.imageUrl ? <Image source={log.imageUrl} contentFit="cover" style={styles.image} /> : null}<View style={styles.meta}><Text style={styles.metaText}>الأجهزة: {log.total}</Text><Text style={styles.metaText}>تم القبول: {log.accepted}</Text><Text style={[styles.metaText, log.failed ? styles.failed : null]}>فشل: {log.failed}</Text></View><Text numberOfLines={1} style={styles.route}>الرابط: {log.url}</Text></SectionCard>) : <EmptyState title="لا يوجد سجل إشعارات" text="ستظهر هنا تفاصيل الإشعارات بعد إرسالها." />}</View></ScreenContainer>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("ar-IQ", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

const styles = StyleSheet.create({ content: { flex: 1, gap: 12, paddingTop: 14 }, card: { gap: 10, padding: 15 }, cardHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" }, source: { color: schoolColors.gold, fontSize: 12, fontWeight: "900" }, date: { color: schoolColors.muted, fontSize: 10 }, body: { color: schoolColors.white, fontSize: 14, fontWeight: "800", lineHeight: 22, textAlign: "right" }, image: { borderRadius: 12, height: 130, width: "100%" }, meta: { flexDirection: "row-reverse", gap: 12 }, metaText: { color: schoolColors.muted, fontSize: 10, fontWeight: "700" }, failed: { color: schoolColors.red }, route: { color: schoolColors.muted, fontSize: 10, textAlign: "right" } });
